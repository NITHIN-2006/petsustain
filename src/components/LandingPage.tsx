import React from 'react';
import { motion } from 'framer-motion';
import { Header } from './ui/header';
import { Hero195 } from './ui/hero-195';
import { MissionCard } from './ui/mission-card';
import { FeatureGrid } from './ui/feature-grid';
import { StepsAccordion } from './ui/steps-accordion';
import { TestimonialCarousel } from './ui/testimonial-carousel';
import { FAQAccordion } from './ui/faq-accordion';
import { CTASection } from './ui/cta-section';
import { Footer } from './ui/footer';
import { Button } from './ui/button';
import { MapPin, Truck, Heart, Shield, Clock, PawPrint, Users, Award, CheckCircle } from 'lucide-react';

interface LandingPageProps {
  onLoginClick: () => void;
  onRegisterClick: () => void;
  onViewAnalytics: () => void;
}

export function LandingPage({ onLoginClick, onRegisterClick, onViewAnalytics }: LandingPageProps) {
  // Mission data
  const missionCards = [
    {
      icon: Heart,
      title: "Our Mission",
      description: "Connect excess food from donors to pet shelters and energy plants. Every meal rescued is a step towards sustainability and saving lives."
    },
    {
      icon: Users,
      title: "Community Impact",
      description: "Join thousands of donors, riders, and shelters working together to reduce food waste and feed pets in need."
    },
    {
      icon: Award,
      title: "Quality First",
      description: "All food undergoes rigorous safety checks and quality testing before reaching shelters and energy plants."
    }
  ];

  // Features data
  const features = [
    {
      id: 'pickup',
      icon: MapPin,
      title: 'Smart Scheduling',
      description: 'Donors easily schedule food pickups with detailed photos and information through our intuitive platform.'
    },
    {
      id: 'tracking',
      icon: Truck,
      title: 'Live GPS Tracking',
      description: 'Real-time tracking ensures transparent and efficient delivery from donor to destination.'
    },
    {
      id: 'quality',
      icon: Shield,
      title: 'Quality Assurance',
      description: 'Every food donation undergoes safety checks and quality testing before distribution.'
    },
    {
      id: 'impact',
      icon: Heart,
      title: 'Direct Impact',
      description: 'Your donations directly feed shelter pets and contribute to renewable energy production.'
    },
    {
      id: 'speed',
      icon: Clock,
      title: 'Fast Delivery',
      description: 'Quick pickup and delivery system minimizes food waste and maximizes freshness.'
    },
    {
      id: 'community',
      icon: PawPrint,
      title: 'Community Driven',
      description: 'Built by and for the community, fostering collaboration between donors, riders, and shelters.'
    }
  ];

  // Steps data
  const steps = [
    {
      id: 'signup',
      title: 'Create Your Account',
      description: 'Sign up as a donor, rider, or shelter partner',
      details: 'Choose your role and complete a quick verification process to join our network.'
    },
    {
      id: 'schedule',
      title: 'Schedule or Accept Pickups',
      description: 'Donors schedule donations, riders accept delivery requests',
      details: 'Use our platform to coordinate pickups with photos, quantities, and preferred time windows.'
    },
    {
      id: 'deliver',
      title: 'Track & Deliver',
      description: 'Real-time GPS tracking from pickup to delivery',
      details: 'Riders collect donations and deliver them with full transparency and safety protocols.'
    },
    {
      id: 'impact',
      title: 'Make an Impact',
      description: 'Food reaches shelters and energy plants, reducing waste',
      details: 'Track your contribution to sustainability goals and see the real-world impact of your donations.'
    }
  ];

  // Testimonials data
  const testimonials = [
    {
      id: '1',
      name: 'Sarah Johnson',
      role: 'Pet Shelter Director',
      rating: 5,
      content: 'PET SUSTAIN has transformed how we feed our animals. The quality and reliability of donations has never been better.'
    },
    {
      id: '2',
      name: 'Mike Chen',
      role: 'Restaurant Owner',
      rating: 5,
      content: 'Easy to use platform that helps us reduce waste while supporting our community. The riders are professional and punctual.'
    },
    {
      id: '3',
      name: 'Lisa Rodriguez',
      role: 'Volunteer Rider',
      rating: 5,
      content: 'Being part of PET SUSTAIN allows me to contribute to both environmental sustainability and animal welfare. It\'s incredibly rewarding.'
    },
    {
      id: '4',
      name: 'David Park',
      role: 'Energy Plant Manager',
      rating: 4,
      content: 'Consistent supply of organic waste has helped us maintain steady biogas production. Great partnership for sustainability.'
    }
  ];

  // FAQ data
  const faqs = [
    {
      id: 'donor-eligibility',
      question: 'Who can donate food?',
      answer: 'Any restaurant, grocery store, caterer, or individual with excess food can donate. We accept non-perishable and perishable food items that meet safety standards.'
    },
    {
      id: 'rider-requirements',
      question: 'What do I need to become a rider?',
      answer: 'Riders need a valid driver\'s license, vehicle insurance, and must pass a background check. Training is provided on food safety and handling procedures.'
    },
    {
      id: 'shelter-partnership',
      question: 'How can shelters partner with PET SUSTAIN?',
      answer: 'Shelters can register through our platform and specify their food needs. We match donations based on location, quantity, and nutritional requirements.'
    },
    {
      id: 'safety-standards',
      question: 'What safety standards do you follow?',
      answer: 'All donations undergo quality checks, temperature monitoring, and follow FDA guidelines for food safety. We prioritize both human and animal health.'
    },
    {
      id: 'costs',
      question: 'Is there a cost to participate?',
      answer: 'The platform is free for donors and shelters. Riders may earn through our partnership program, and energy plants pay fair market rates for organic waste.'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Header */}
      <Header
        brandName="PET SUSTAIN"
        onLoginClick={onLoginClick}
        onRegisterClick={onRegisterClick}
        onViewAnalytics={onViewAnalytics}
      />

      {/* Hero Section */}
      <Hero195
        onStartDonating={onRegisterClick}
        onRiderClick={onRegisterClick}
      />

      {/* Mission Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <motion.h2
            className="text-3xl md:text-4xl font-bold text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            Why PET SUSTAIN?
          </motion.h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {missionCards.map((card, index) => (
              <MissionCard
                key={index}
                icon={card.icon}
                title={card.title}
                description={card.description}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <motion.h2
            className="text-3xl md:text-4xl font-bold text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            How It Works
          </motion.h2>
          <FeatureGrid features={features} columns={3} />
        </div>
      </section>

      {/* Steps Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <motion.h2
            className="text-3xl md:text-4xl font-bold text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            The Process
          </motion.h2>
          <StepsAccordion steps={steps} />
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <motion.h2
            className="text-3xl md:text-4xl font-bold text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            What Our Community Says
          </motion.h2>
          <TestimonialCarousel testimonials={testimonials} />
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <motion.h2
            className="text-3xl md:text-4xl font-bold text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            Frequently Asked Questions
          </motion.h2>
          <FAQAccordion faqs={faqs} />
        </div>
      </section>

      {/* CTA Section */}
      <CTASection
        title="Ready to Make a Difference?"
        subtitle="Join thousands helping reduce waste and feed pets. Start your journey today."
        primaryButtonText="Create Free Account"
        primaryButtonAction={onRegisterClick}
        secondaryButtonText="Learn More"
        secondaryButtonAction={() => {}}
      />

    
  {/* Footer */}
      <Footer
        brandName="PET SUSTAIN"
        tagline="Reducing food waste, feeding hope."
      />
    </div>
  );
}
