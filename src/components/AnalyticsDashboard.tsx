import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { TrendingUp, Package, CheckCircle, Users } from 'lucide-react';

// Mock data for food waste by source type
const foodWasteBySource = [
  { name: 'Hotels', value: 450, percentage: 35 },
  { name: 'Restaurants', value: 320, percentage: 25 },
  { name: 'Mess Halls', value: 280, percentage: 22 },
  { name: 'Catering Services', value: 150, percentage: 12 },
  { name: 'Bakeries', value: 80, percentage: 6 }
];

// Mock data for top donors
const topDonors = [
  { name: 'Grand Hyatt Hotel', donations: 156, weight: 2340 },
  { name: 'Taj Palace', donations: 142, weight: 2130 },
  { name: 'College Mess - IIT', donations: 128, weight: 1920 },
  { name: 'Paradise Restaurant', donations: 98, weight: 1470 },
  { name: 'Cafe Niloufer', donations: 87, weight: 1305 },
  { name: 'Hotel Green Park', donations: 76, weight: 1140 },
  { name: 'Corporate Canteen - TCS', donations: 65, weight: 975 },
  { name: 'Bikanervala Sweets', donations: 54, weight: 810 }
];

// Mock data for monthly trends
const monthlyData = [
  { month: 'Jan', rescued: 420, delivered: 380, failed: 40 },
  { month: 'Feb', rescued: 510, delivered: 465, failed: 45 },
  { month: 'Mar', rescued: 680, delivered: 625, failed: 55 },
  { month: 'Apr', rescued: 750, delivered: 695, failed: 55 },
  { month: 'May', rescued: 890, delivered: 825, failed: 65 },
  { month: 'Jun', rescued: 1020, delivered: 950, failed: 70 }
];

const COLORS = ['#3b82f6', '#06b6d4', '#8b5cf6', '#ec4899', '#f97316'];

export function AnalyticsDashboard() {
  const totalRescued = monthlyData.reduce((sum, m) => sum + m.rescued, 0);
  const totalDelivered = monthlyData.reduce((sum, m) => sum + m.delivered, 0);
  const totalDonors = topDonors.length;
  const successRate = ((totalDelivered / totalRescued) * 100).toFixed(1);

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Total Food Rescued</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{totalRescued} kg</div>
            <p className="text-xs text-muted-foreground">Last 6 months</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Successfully Delivered</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{totalDelivered} kg</div>
            <p className="text-xs text-muted-foreground">To pet shelters</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Active Donors</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{totalDonors}</div>
            <p className="text-xs text-muted-foreground">Registered contributors</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Success Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{successRate}%</div>
            <p className="text-xs text-muted-foreground">Test pass rate</p>
          </CardContent>
        </Card>
      </div>

      {/* Food Waste by Source - Pie and Bar Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Food Waste by Source Type</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={foodWasteBySource}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percentage }) => `${name}: ${percentage}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {foodWasteBySource.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Source Distribution (kg)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={foodWasteBySource}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-15} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Top Donors */}
      <Card>
        <CardHeader>
          <CardTitle>Top Donors by Contribution</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart
              data={topDonors}
              layout="vertical"
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="name" type="category" width={150} />
              <Tooltip 
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-white p-3 border rounded-lg shadow-lg">
                        <p className="font-medium">{payload[0].payload.name}</p>
                        <p className="text-sm text-muted-foreground">
                          Donations: {payload[0].payload.donations}
                        </p>
                        <p className="text-sm text-primary">
                          Total: {payload[0].value} kg
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="weight" fill="#06b6d4" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Monthly Trends */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Food Rescue Trends</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="rescued" stroke="#3b82f6" strokeWidth={2} name="Total Rescued (kg)" />
              <Line type="monotone" dataKey="delivered" stroke="#10b981" strokeWidth={2} name="Successfully Delivered (kg)" />
              <Line type="monotone" dataKey="failed" stroke="#ef4444" strokeWidth={2} name="Failed Tests (kg)" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Detailed Source Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Detailed Source Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {foodWasteBySource.map((source, index) => (
              <div key={source.name} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-4 h-4 rounded" 
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  />
                  <span>{source.name}</span>
                </div>
                <div className="flex items-center gap-6 text-sm text-muted-foreground">
                  <span>{source.value} kg</span>
                  <span className="w-16 text-right">{source.percentage}%</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
