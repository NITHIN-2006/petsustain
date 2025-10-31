import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient as createServerClient } from 'jsr:@supabase/supabase-js@2';
import * as kv from './kv_store.tsx';

const app = new Hono();

app.use('*', cors());
app.use('*', logger(console.log));

const supabase = createServerClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

// Default admin credentials
const DEFAULT_ADMIN_EMAIL = 'admin@petsustain.com';
const DEFAULT_ADMIN_PASSWORD = 'Admin@123';

// Initialize default admin account
async function initializeDefaultAdmin() {
  try {
    console.log('🔄 Checking for default admin account...');
    
    // Check if admin already exists
    const { data: existingUsers, error: listError } = await supabase.auth.admin.listUsers();
    
    if (listError) {
      console.error('❌ Error checking for existing admin:', listError);
      return { success: false, error: listError };
    }

    console.log(`📋 Found ${existingUsers?.users?.length || 0} existing users`);

    const adminExists = existingUsers?.users?.some(
      user => user.email === DEFAULT_ADMIN_EMAIL
    );

    if (adminExists) {
      console.log('✅ Default admin account already exists:', DEFAULT_ADMIN_EMAIL);
      return { success: true, alreadyExists: true };
    }

    console.log('🔧 Creating default admin account...');
    
    // Create default admin
    const { data, error } = await supabase.auth.admin.createUser({
      email: DEFAULT_ADMIN_EMAIL,
      password: DEFAULT_ADMIN_PASSWORD,
      user_metadata: { 
        name: 'System Administrator', 
        phone: '+1234567890', 
        role: 'admin' 
      },
      email_confirm: true
    });

    if (error) {
      console.error('❌ Error creating default admin:', error);
      return { success: false, error };
    }

    console.log('✅ Default admin account created successfully!');
    console.log('📧 Email:', DEFAULT_ADMIN_EMAIL);
    console.log('🔑 Password:', DEFAULT_ADMIN_PASSWORD);
    console.log('⚠️  IMPORTANT: Change these credentials after first login!');
    
    return { success: true, created: true, user: data.user };
  } catch (error: any) {
    console.error('❌ Exception while initializing default admin:', error);
    return { success: false, error };
  }
}

// Health check
app.get('/make-server-dadc5e51/health', async (c) => {
  // Initialize admin on first health check
  await initializeDefaultAdmin();
  return c.json({ status: 'ok', service: 'PET SUSTAIN API' });
});

// Endpoint to manually initialize admin (for troubleshooting)
app.post('/make-server-dadc5e51/auth/init-admin', async (c) => {
  try {
    const result = await initializeDefaultAdmin();
    return c.json({ 
      ...result,
      message: result.success 
        ? (result.alreadyExists ? 'Admin already exists' : 'Admin created successfully')
        : 'Failed to initialize admin',
      credentials: {
        email: DEFAULT_ADMIN_EMAIL,
        password: DEFAULT_ADMIN_PASSWORD
      }
    });
  } catch (error: any) {
    console.error('Admin init error:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

// Signup endpoint
app.post('/make-server-dadc5e51/auth/signup', async (c) => {
  try {
    const { email, password, name, phone, role } = await c.req.json();

    // Create user with Supabase Auth
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { 
        name, 
        phone, 
        role: role || 'user' 
      },
      email_confirm: true // Auto-confirm since we don't have email server configured
    });

    if (error) {
      console.error('Signup error:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ 
      success: true, 
      user: {
        id: data.user.id,
        email: data.user.email,
        role: data.user.user_metadata?.role
      }
    });
  } catch (error: any) {
    console.error('Signup error:', error);
    return c.json({ error: error.message || 'Signup failed' }, 500);
  }
});

// Get user profile
app.get('/make-server-dadc5e51/auth/profile', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);

    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    return c.json({
      id: user.id,
      email: user.email,
      role: user.user_metadata?.role || 'user',
      name: user.user_metadata?.name,
      phone: user.user_metadata?.phone
    });
  } catch (error: any) {
    console.error('Profile error:', error);
    return c.json({ error: error.message }, 500);
  }
});

// ===== PICKUP MANAGEMENT =====

// Create a new pickup request
app.post('/make-server-a8bc91bd/pickups', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);

    if (authError || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { location, lat, lng, weight, foodType, timeWindow, photos } = await c.req.json();

    const pickup = {
      id: crypto.randomUUID(),
      userId: user.id,
      userEmail: user.email,
      userName: user.user_metadata?.name || 'Unknown',
      location,
      lat,
      lng,
      weight,
      foodType,
      timeWindow,
      photos: photos || [],
      status: 'requested',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      testResults: null,
      assignedRiderId: null,
      finalDestination: null
    };

    await kv.set(`pickup:${pickup.id}`, pickup);
    
    // Add to list of all pickups
    const allPickups = await kv.get('pickups:all') || [];
    allPickups.push(pickup.id);
    await kv.set('pickups:all', allPickups);

    console.log(`✅ Pickup created: ${pickup.id} at location (${lat}, ${lng})`);

    return c.json({ success: true, pickup });
  } catch (error: any) {
    console.error('Error creating pickup:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Get all pickups for a user
app.get('/make-server-a8bc91bd/pickups/my', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);

    if (authError || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const allPickupIds = await kv.get('pickups:all') || [];
    const pickups = [];

    for (const id of allPickupIds) {
      const pickup = await kv.get(`pickup:${id}`);
      if (pickup && pickup.userId === user.id) {
        pickups.push(pickup);
      }
    }

    // Sort by createdAt descending
    pickups.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return c.json({ pickups });
  } catch (error: any) {
    console.error('Error fetching pickups:', error);
    return c.json({ error: error.message }, 500);
  }
});

// ===== RIDER LOCATION & ASSIGNMENTS =====

// Update rider's current location
app.post('/make-server-a8bc91bd/riders/location', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);

    if (authError || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { lat, lng } = await c.req.json();

    await kv.set(`rider:location:${user.id}`, {
      lat,
      lng,
      updatedAt: new Date().toISOString()
    });

    console.log(`📍 Rider ${user.id} location updated: (${lat}, ${lng})`);

    return c.json({ success: true });
  } catch (error: any) {
    console.error('Error updating rider location:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Calculate distance between two coordinates (Haversine formula)
function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Radius of Earth in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Get nearby pickups for a rider (within 50km radius)
app.get('/make-server-a8bc91bd/riders/nearby-pickups', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);

    if (authError || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    // Get rider's current location
    const riderLocation = await kv.get(`rider:location:${user.id}`);
    
    if (!riderLocation) {
      return c.json({ error: 'Rider location not set. Please enable location tracking.' }, 400);
    }

    const radius = 50; // 50km radius
    const allPickupIds = await kv.get('pickups:all') || [];
    const nearbyPickups = [];

    for (const id of allPickupIds) {
      const pickup = await kv.get(`pickup:${id}`);
      
      // Only show requested or assigned pickups (not completed ones)
      if (pickup && (pickup.status === 'requested' || pickup.status === 'assigned')) {
        const distance = calculateDistance(
          riderLocation.lat,
          riderLocation.lng,
          pickup.lat,
          pickup.lng
        );

        if (distance <= radius) {
          nearbyPickups.push({
            ...pickup,
            distance: distance.toFixed(1)
          });
        }
      }
    }

    // Sort by distance
    nearbyPickups.sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance));

    console.log(`📍 Found ${nearbyPickups.length} pickups within ${radius}km of rider ${user.id}`);

    return c.json({ pickups: nearbyPickups, riderLocation });
  } catch (error: any) {
    console.error('Error fetching nearby pickups:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Assign pickup to rider
app.post('/make-server-a8bc91bd/pickups/:id/assign', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);

    if (authError || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const pickupId = c.req.param('id');
    const pickup = await kv.get(`pickup:${pickupId}`);

    if (!pickup) {
      return c.json({ error: 'Pickup not found' }, 404);
    }

    if (pickup.status !== 'requested') {
      return c.json({ error: 'Pickup already assigned' }, 400);
    }

    pickup.status = 'assigned';
    pickup.assignedRiderId = user.id;
    pickup.assignedRiderName = user.user_metadata?.name || 'Unknown';
    pickup.updatedAt = new Date().toISOString();

    await kv.set(`pickup:${pickupId}`, pickup);

    console.log(`✅ Pickup ${pickupId} assigned to rider ${user.id}`);

    return c.json({ success: true, pickup });
  } catch (error: any) {
    console.error('Error assigning pickup:', error);
    return c.json({ error: error.message }, 500);
  }
});

// ===== FOOD TESTING =====

// Submit test results
app.post('/make-server-a8bc91bd/pickups/:id/test', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);

    if (authError || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const pickupId = c.req.param('id');
    const { ph, temperature, cookingTime, notes } = await c.req.json();

    const pickup = await kv.get(`pickup:${pickupId}`);

    if (!pickup) {
      return c.json({ error: 'Pickup not found' }, 404);
    }

    if (pickup.assignedRiderId !== user.id) {
      return c.json({ error: 'You are not assigned to this pickup' }, 403);
    }

    // Determine if food is safe for pets
    // Safe range: pH 5.0-7.5, temp < 60°C
    const isSafe = ph >= 5.0 && ph <= 7.5 && temperature < 60;

    pickup.testResults = {
      ph,
      temperature,
      cookingTime,
      notes,
      isSafe,
      testedBy: user.id,
      testedAt: new Date().toISOString()
    };

    pickup.status = 'tested';
    pickup.finalDestination = isSafe ? 'pet_shelter' : 'power_plant';
    pickup.updatedAt = new Date().toISOString();

    await kv.set(`pickup:${pickupId}`, pickup);

    console.log(`🧪 Pickup ${pickupId} tested - Safe: ${isSafe}, Destination: ${pickup.finalDestination}`);

    return c.json({ success: true, pickup, isSafe, destination: pickup.finalDestination });
  } catch (error: any) {
    console.error('Error submitting test results:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Mark pickup as delivered
app.post('/make-server-a8bc91bd/pickups/:id/deliver', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);

    if (authError || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const pickupId = c.req.param('id');
    const pickup = await kv.get(`pickup:${pickupId}`);

    if (!pickup) {
      return c.json({ error: 'Pickup not found' }, 404);
    }

    if (pickup.assignedRiderId !== user.id) {
      return c.json({ error: 'You are not assigned to this pickup' }, 403);
    }

    pickup.status = 'delivered';
    pickup.deliveredAt = new Date().toISOString();
    pickup.updatedAt = new Date().toISOString();

    await kv.set(`pickup:${pickupId}`, pickup);

    console.log(`✅ Pickup ${pickupId} delivered to ${pickup.finalDestination}`);

    return c.json({ success: true, pickup });
  } catch (error: any) {
    console.error('Error marking pickup as delivered:', error);
    return c.json({ error: error.message }, 500);
  }
});

// ===== ADMIN ENDPOINTS =====

// Get all pickups (admin only)
app.get('/make-server-a8bc91bd/admin/pickups', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);

    if (authError || !user || user.user_metadata?.role !== 'admin') {
      return c.json({ error: 'Unauthorized - Admin access required' }, 403);
    }

    const allPickupIds = await kv.get('pickups:all') || [];
    const pickups = [];

    for (const id of allPickupIds) {
      const pickup = await kv.get(`pickup:${id}`);
      if (pickup) {
        pickups.push(pickup);
      }
    }

    // Sort by createdAt descending
    pickups.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return c.json({ pickups });
  } catch (error: any) {
    console.error('Error fetching all pickups:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Get analytics data
app.get('/make-server-a8bc91bd/analytics', async (c) => {
  try {
    const allPickupIds = await kv.get('pickups:all') || [];
    const pickups = [];

    for (const id of allPickupIds) {
      const pickup = await kv.get(`pickup:${id}`);
      if (pickup) {
        pickups.push(pickup);
      }
    }

    // Calculate analytics
    const totalPickups = pickups.length;
    const totalWeight = pickups.reduce((sum, p) => sum + (p.weight || 0), 0);
    const deliveredPickups = pickups.filter(p => p.status === 'delivered');
    const toPetShelter = pickups.filter(p => p.finalDestination === 'pet_shelter').length;
    const toPowerPlant = pickups.filter(p => p.finalDestination === 'power_plant').length;

    return c.json({
      totalPickups,
      totalWeight,
      deliveredCount: deliveredPickups.length,
      toPetShelter,
      toPowerPlant,
      pickups: pickups.slice(0, 20) // Last 20 for charts
    });
  } catch (error: any) {
    console.error('Error fetching analytics:', error);
    return c.json({ error: error.message }, 500);
  }
});

console.log('PET SUSTAIN Server starting...');
console.log('Admin will be initialized on first health check or manual init');

Deno.serve(app.fetch);
