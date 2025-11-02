'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Authenticator, useAuthenticator } from '@aws-amplify/ui-react';
import AuthWrapper from '@/components/AuthWrapper';
import { 
  Building2, 
  Users, 
  DollarSign, 
  Briefcase, 
  TrendingUp, 
  ArrowRight, 
  ArrowLeft,
  Check,
  Sparkles,
  Edit2,
  Eye
} from 'lucide-react';
import ParticleBackground from '@/components/ParticleBackground';
import apiService from '@/services/api';
import '@/lib/amplify-config';

interface CompanyData {
  companyName: string;
  industry: string;
  companySize: string;
  annualRevenue: string; // Changed from number to string for dropdown options
  numberOfClients: string | number; // Allow string for better input UX
  monthlyBudget: string; // Changed from number to string for dropdown options
  softwareLicenses: string | number; // Allow string for better input UX
  goals: string[];
  
  // Advanced Financial Data
  isPubliclyListed: boolean;
  stockSymbol?: string;
  stockExchange?: string;
  
  // Operating Revenue
  serviceRevenue: string | number; // Allow string for better input UX
  salesRevenue: string | number; // Allow string for better input UX
  
  // Non-Operating Revenue
  interestRevenue: string | number; // Allow string for better input UX
  rentRevenue: string | number; // Allow string for better input UX
  
  // Expenses
  operatingExpenses: string | number; // Allow string for better input UX
  personalExpenses: string | number; // Allow string for better input UX
  
  // Assets & Equity
  totalAssets: string | number; // Allow string for better input UX
  shareholderEquity: string | number; // Allow string for better input UX
  
  // Business Type
  businessType: string;
  domainMappings: string[];
}

function OnboardingContent() {
  const router = useRouter();
  const { user } = useAuthenticator((context) => [context.user]);
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const totalSteps = 7; // Increased from 6 to 7 (added review step)
  const [showReview, setShowReview] = useState(false);

  const [formData, setFormData] = useState<CompanyData>({
    companyName: '',
    industry: '',
    companySize: '',
    annualRevenue: '', // Changed from 0 to ''
    numberOfClients: 0,
    monthlyBudget: '', // Changed from 0 to ''
    softwareLicenses: 0,
    goals: [],
    
    // Advanced Financial Data
    isPubliclyListed: false,
    stockSymbol: '',
    stockExchange: '',
    
    // Operating Revenue
    serviceRevenue: 0,
    salesRevenue: 0,
    
    // Non-Operating Revenue
    interestRevenue: 0,
    rentRevenue: 0,
    
    // Expenses
    operatingExpenses: 0,
    personalExpenses: 0,
    
    // Assets & Equity
    totalAssets: 0,
    shareholderEquity: 0,
    
    // Business Type
    businessType: '',
    domainMappings: []
  });

  const industries = [
    'Technology', 'Healthcare', 'Finance', 'Manufacturing', 
    'Retail', 'Education', 'Real Estate', 'Other'
  ];

  const companySizes = [
    '1-10 employees',
    '11-50 employees',
    '51-200 employees',
    '201-500 employees',
    '500+ employees'
  ];

  const goalOptions = [
    'Increase Profitability',
    'Reduce Costs',
    'Improve Client Retention',
    'Optimize Software Spending',
    'Grow Revenue',
    'Better Forecasting'
  ];

  const businessTypes = [
    'Service Provider (MSP)',
    'Product Sales',
    'SaaS/Subscription',
    'Manufacturing',
    'Consulting',
    'E-commerce',
    'Hybrid (Multiple Revenue Streams)'
  ];

  const domainOptions = [
    'IT Services',
    'Cloud Infrastructure',
    'Cybersecurity',
    'Software Development',
    'Data Analytics',
    'Marketing Services',
    'Financial Services',
    'Healthcare Services'
  ];

  const stockExchanges = [
    'NYSE',
    'NASDAQ',
    'LSE',
    'TSE',
    'NSE',
    'BSE',
    'Other'
  ];

  const handleInputChange = (field: keyof CompanyData, value: string | boolean | number) => {
    // Convert string to number for numeric fields (excluding annualRevenue and monthlyBudget which are dropdown strings)
    const numericFields: (keyof CompanyData)[] = [
      'numberOfClients', 'softwareLicenses',
      'serviceRevenue', 'salesRevenue', 'interestRevenue', 'rentRevenue',
      'operatingExpenses', 'personalExpenses', 'totalAssets', 'shareholderEquity'
    ];
    
    let processedValue = value;
    if (numericFields.includes(field) && typeof value === 'string') {
      // Allow empty string to remain as empty string for better UX
      // Only convert to number when the value is not empty
      if (value === '') {
        processedValue = ''; // Keep as empty string to allow clearing the field
      } else {
        // Convert to number only if the string is not empty
        const numValue = Number(value);
        processedValue = isNaN(numValue) ? 0 : numValue;
      }
    }
    
    setFormData(prev => ({ ...prev, [field]: processedValue }));
  };

  const handleGoalToggle = (goal: string) => {
    setFormData(prev => ({
      ...prev,
      goals: prev.goals.includes(goal)
        ? prev.goals.filter(g => g !== goal)
        : [...prev.goals, goal]
    }));
  };

  const handleDomainToggle = (domain: string) => {
    setFormData(prev => ({
      ...prev,
      domainMappings: prev.domainMappings.includes(domain)
        ? prev.domainMappings.filter(d => d !== domain)
        : [...prev.domainMappings, domain]
    }));
  };

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleEditStep = (step: number) => {
    setCurrentStep(step);
    setShowReview(false);
  };

  const handleReview = () => {
    setShowReview(true);
    setCurrentStep(7);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      console.log('Submitting company data for user:', user?.username, formData);
      
      // Convert string values to numbers for API submission
      const apiData = {
        ...formData,
        numberOfClients: typeof formData.numberOfClients === 'string' ? 
          parseFloat(formData.numberOfClients) || 0 : formData.numberOfClients,
        softwareLicenses: typeof formData.softwareLicenses === 'string' ? 
          parseFloat(formData.softwareLicenses) || 0 : formData.softwareLicenses,
        serviceRevenue: typeof formData.serviceRevenue === 'string' ? 
          parseFloat(formData.serviceRevenue) || 0 : formData.serviceRevenue,
        salesRevenue: typeof formData.salesRevenue === 'string' ? 
          parseFloat(formData.salesRevenue) || 0 : formData.salesRevenue,
        interestRevenue: typeof formData.interestRevenue === 'string' ? 
          parseFloat(formData.interestRevenue) || 0 : formData.interestRevenue,
        rentRevenue: typeof formData.rentRevenue === 'string' ? 
          parseFloat(formData.rentRevenue) || 0 : formData.rentRevenue,
        operatingExpenses: typeof formData.operatingExpenses === 'string' ? 
          parseFloat(formData.operatingExpenses) || 0 : formData.operatingExpenses,
        personalExpenses: typeof formData.personalExpenses === 'string' ? 
          parseFloat(formData.personalExpenses) || 0 : formData.personalExpenses,
        totalAssets: typeof formData.totalAssets === 'string' ? 
          parseFloat(formData.totalAssets) || 0 : formData.totalAssets,
        shareholderEquity: typeof formData.shareholderEquity === 'string' ? 
          parseFloat(formData.shareholderEquity) || 0 : formData.shareholderEquity,
      };
      
      // Save to backend API
      try {
        await apiService.saveOnboardingData({
          userId: user?.username || user?.signInDetails?.loginId,
          ...apiData,
          onboardingCompletedAt: new Date().toISOString()
        });
        console.log('Successfully saved to backend');
      } catch (apiError) {
        console.error('API error (continuing anyway):', apiError);
        // Continue even if API fails - data is stored locally
      }
      
      // Store in localStorage as backup
      localStorage.setItem('onboardingComplete', 'true');
      localStorage.setItem('companyData', JSON.stringify(apiData));
      localStorage.setItem('userId', user?.username || user?.signInDetails?.loginId || '');
      
      // Redirect to dashboard
      router.push('/dashboard');
    } catch (error) {
      console.error('Error saving company data:', error);
      alert('There was an error saving your data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return formData.companyName && formData.industry && formData.companySize;
      case 2:
        return formData.annualRevenue && formData.numberOfClients;
      case 3:
        return formData.monthlyBudget && formData.softwareLicenses;
      case 4:
        // Stock info is optional, but if publicly listed, require stock symbol
        if (formData.isPubliclyListed) {
          return formData.stockSymbol && formData.stockExchange;
        }
        return true;
      case 5:
        // Revenue breakdown - at least one revenue source required
        return formData.serviceRevenue || formData.salesRevenue || 
               formData.interestRevenue || formData.rentRevenue;
      case 6:
        return formData.goals.length > 0 && formData.businessType && formData.domainMappings.length > 0;
      case 7:
        // Review step - always valid
        return true;
      default:
        return false;
    }
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 overflow-hidden">
      <ParticleBackground />
      
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-2xl"
        >
          {/* Header */}
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-2 mb-4 rounded-full bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/30"
            >
              <Sparkles className="w-4 h-4 text-blue-400" />
              <span className="text-sm font-medium text-blue-400">
                Welcome to ProfitPilot
              </span>
            </motion.div>
            
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
              Let's Set Up Your Company
            </h1>
            <p className="text-slate-400">
              Tell us about your business to personalize your experience
            </p>
          </div>

          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex justify-between mb-2">
              {[1, 2, 3, 4, 5, 6, 7].map((step) => (
                <div
                  key={step}
                  className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all ${
                    step <= currentStep
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 border-blue-500 text-white'
                      : 'border-slate-700 text-slate-500'
                  }`}
                >
                  {step < currentStep ? <Check className="w-5 h-5" /> : step === 7 ? <Eye className="w-5 h-5" /> : step}
                </div>
              ))}
            </div>
            <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: '25%' }}
                animate={{ width: `${(currentStep / totalSteps) * 100}%` }}
                transition={{ duration: 0.3 }}
                className="h-full bg-gradient-to-r from-blue-600 to-purple-600"
              />
            </div>
          </div>

          {/* Form Card */}
          <motion.div
            className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-8"
          >
            <AnimatePresence mode="wait">
              {/* Step 1: Company Basics */}
              {currentStep === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-gradient-to-br from-blue-600/30 to-purple-600/30 rounded-xl">
                      <Building2 className="w-6 h-6 text-blue-400" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-white">Company Basics</h2>
                      <p className="text-sm text-slate-400">Tell us about your organization</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Company Name *
                    </label>
                    <input
                      type="text"
                      value={formData.companyName}
                      onChange={(e) => handleInputChange('companyName', e.target.value)}
                      placeholder="Enter your company name"
                      className="w-full px-4 py-3 bg-slate-800/50 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Industry *
                    </label>
                    <select
                      value={formData.industry}
                      onChange={(e) => handleInputChange('industry', e.target.value)}
                      className="w-full px-4 py-3 bg-slate-800/50 border border-white/10 rounded-lg text-white focus:outline-none focus:border-blue-500 transition-colors"
                    >
                      <option value="">Select your industry</option>
                      {industries.map((ind) => (
                        <option key={ind} value={ind}>{ind}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Company Size *
                    </label>
                    <select
                      value={formData.companySize}
                      onChange={(e) => handleInputChange('companySize', e.target.value)}
                      className="w-full px-4 py-3 bg-slate-800/50 border border-white/10 rounded-lg text-white focus:outline-none focus:border-blue-500 transition-colors"
                    >
                      <option value="">Select company size</option>
                      {companySizes.map((size) => (
                        <option key={size} value={size}>{size}</option>
                      ))}
                    </select>
                  </div>
                </motion.div>
              )}

              {/* Step 2: Financial Information */}
              {currentStep === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-gradient-to-br from-blue-600/30 to-purple-600/30 rounded-xl">
                      <DollarSign className="w-6 h-6 text-blue-400" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-white">Financial Information</h2>
                      <p className="text-sm text-slate-400">Help us understand your revenue</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Annual Revenue *
                    </label>
                    <select
                      value={formData.annualRevenue}
                      onChange={(e) => handleInputChange('annualRevenue', e.target.value)}
                      className="w-full px-4 py-3 bg-slate-800/50 border border-white/10 rounded-lg text-white focus:outline-none focus:border-blue-500 transition-colors"
                    >
                      <option value="">Select annual revenue</option>
                      <option value="< $100K">&lt; $100K</option>
                      <option value="$100K - $500K">$100K - $500K</option>
                      <option value="$500K - $1M">$500K - $1M</option>
                      <option value="$1M - $5M">$1M - $5M</option>
                      <option value="$5M - $10M">$5M - $10M</option>
                      <option value="> $10M">&gt; $10M</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Number of Clients *
                    </label>
                    <input
                      type="number"
                      value={formData.numberOfClients}
                      onChange={(e) => handleInputChange('numberOfClients', e.target.value)}
                      placeholder="e.g., 50"
                      className="w-full px-4 py-3 bg-slate-800/50 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                    />
                  </div>
                </motion.div>
              )}

              {/* Step 3: Operations */}
              {currentStep === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-gradient-to-br from-blue-600/30 to-purple-600/30 rounded-xl">
                      <Briefcase className="w-6 h-6 text-blue-400" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-white">Operations</h2>
                      <p className="text-sm text-slate-400">Budget and software details</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Monthly Budget *
                    </label>
                    <select
                      value={formData.monthlyBudget}
                      onChange={(e) => handleInputChange('monthlyBudget', e.target.value)}
                      className="w-full px-4 py-3 bg-slate-800/50 border border-white/10 rounded-lg text-white focus:outline-none focus:border-blue-500 transition-colors"
                    >
                      <option value="">Select monthly budget</option>
                      <option value="< $10K">&lt; $10K</option>
                      <option value="$10K - $50K">$10K - $50K</option>
                      <option value="$50K - $100K">$50K - $100K</option>
                      <option value="$100K - $500K">$100K - $500K</option>
                      <option value="> $500K">&gt; $500K</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Number of Software Licenses *
                    </label>
                    <input
                      type="number"
                      value={formData.softwareLicenses}
                      onChange={(e) => handleInputChange('softwareLicenses', e.target.value)}
                      placeholder="e.g., 25"
                      className="w-full px-4 py-3 bg-slate-800/50 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                    />
                  </div>
                </motion.div>
              )}

              {/* Step 4: Stock & Market Information */}
              {currentStep === 4 && (
                <motion.div
                  key="step4"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-gradient-to-br from-blue-600/30 to-purple-600/30 rounded-xl">
                      <TrendingUp className="w-6 h-6 text-blue-400" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-white">Stock & Market Information</h2>
                      <p className="text-sm text-slate-400">For publicly traded companies</p>
                    </div>
                  </div>

                  <div>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.isPubliclyListed}
                        onChange={(e) => handleInputChange('isPubliclyListed', e.target.checked)}
                        className="w-5 h-5 rounded bg-slate-800/50 border-white/10 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-slate-300">My company is publicly listed</span>
                    </label>
                  </div>

                  {formData.isPubliclyListed && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                          Stock Symbol / Ticker *
                        </label>
                        <input
                          type="text"
                          value={formData.stockSymbol}
                          onChange={(e) => handleInputChange('stockSymbol', e.target.value.toUpperCase())}
                          placeholder="e.g., AAPL, MSFT"
                          className="w-full px-4 py-3 bg-slate-800/50 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors uppercase"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                          Stock Exchange *
                        </label>
                        <select
                          value={formData.stockExchange}
                          onChange={(e) => handleInputChange('stockExchange', e.target.value)}
                          className="w-full px-4 py-3 bg-slate-800/50 border border-white/10 rounded-lg text-white focus:outline-none focus:border-blue-500 transition-colors"
                        >
                          <option value="">Select exchange</option>
                          {stockExchanges.map((exchange) => (
                            <option key={exchange} value={exchange}>{exchange}</option>
                          ))}
                        </select>
                      </div>
                    </>
                  )}

                  {!formData.isPubliclyListed && (
                    <div className="p-4 bg-blue-600/10 border border-blue-500/30 rounded-lg">
                      <p className="text-sm text-slate-300">
                        💡 If your company isn't publicly traded, that's okay! We'll use other metrics to analyze your performance.
                      </p>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Step 5: Revenue & Expense Breakdown */}
              {currentStep === 5 && (
                <motion.div
                  key="step5"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-gradient-to-br from-blue-600/30 to-purple-600/30 rounded-xl">
                      <DollarSign className="w-6 h-6 text-blue-400" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-white">Revenue & Expense Breakdown</h2>
                      <p className="text-sm text-slate-400">Detailed financial analysis</p>
                    </div>
                  </div>

                  {/* Operating Revenue */}
                  <div className="p-4 bg-green-600/10 border border-green-500/30 rounded-lg">
                    <h3 className="text-sm font-semibold text-green-400 mb-3">Operating Revenue (Core Business)</h3>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs text-slate-400 mb-2">
                          Service Revenue (Monthly)
                        </label>
                        <input
                          type="number"
                          value={formData.serviceRevenue}
                          onChange={(e) => handleInputChange('serviceRevenue', e.target.value)}
                          placeholder="0"
                          className="w-full px-4 py-2 bg-slate-800/50 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-green-500 transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-slate-400 mb-2">
                          Sales Revenue (Monthly)
                        </label>
                        <input
                          type="number"
                          value={formData.salesRevenue}
                          onChange={(e) => handleInputChange('salesRevenue', e.target.value)}
                          placeholder="0"
                          className="w-full px-4 py-2 bg-slate-800/50 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-green-500 transition-colors"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Non-Operating Revenue */}
                  <div className="p-4 bg-blue-600/10 border border-blue-500/30 rounded-lg">
                    <h3 className="text-sm font-semibold text-blue-400 mb-3">Non-Operating Revenue (Secondary Sources)</h3>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs text-slate-400 mb-2">
                          Interest Revenue (Monthly)
                        </label>
                        <input
                          type="number"
                          value={formData.interestRevenue}
                          onChange={(e) => handleInputChange('interestRevenue', e.target.value)}
                          placeholder="0"
                          className="w-full px-4 py-2 bg-slate-800/50 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-slate-400 mb-2">
                          Rent/Property Revenue (Monthly)
                        </label>
                        <input
                          type="number"
                          value={formData.rentRevenue}
                          onChange={(e) => handleInputChange('rentRevenue', e.target.value)}
                          placeholder="0"
                          className="w-full px-4 py-2 bg-slate-800/50 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Expenses */}
                  <div className="p-4 bg-red-600/10 border border-red-500/30 rounded-lg">
                    <h3 className="text-sm font-semibold text-red-400 mb-3">Expenses</h3>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs text-slate-400 mb-2">
                          Operating Expenses (Monthly)
                        </label>
                        <input
                          type="number"
                          value={formData.operatingExpenses}
                          onChange={(e) => handleInputChange('operatingExpenses', e.target.value)}
                          placeholder="0"
                          className="w-full px-4 py-2 bg-slate-800/50 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-red-500 transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-slate-400 mb-2">
                          Personal Expenses (Non-Operating, Monthly)
                        </label>
                        <input
                          type="number"
                          value={formData.personalExpenses}
                          onChange={(e) => handleInputChange('personalExpenses', e.target.value)}
                          placeholder="0"
                          className="w-full px-4 py-2 bg-slate-800/50 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-red-500 transition-colors"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Assets & Equity */}
                  <div className="p-4 bg-purple-600/10 border border-purple-500/30 rounded-lg">
                    <h3 className="text-sm font-semibold text-purple-400 mb-3">Assets & Equity</h3>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs text-slate-400 mb-2">
                          Total Assets (Current Value)
                        </label>
                        <input
                          type="number"
                          value={formData.totalAssets}
                          onChange={(e) => handleInputChange('totalAssets', e.target.value)}
                          placeholder="0"
                          className="w-full px-4 py-2 bg-slate-800/50 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-slate-400 mb-2">
                          Shareholder Equity / Market Value
                        </label>
                        <input
                          type="number"
                          value={formData.shareholderEquity}
                          onChange={(e) => handleInputChange('shareholderEquity', e.target.value)}
                          placeholder="0"
                          className="w-full px-4 py-2 bg-slate-800/50 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition-colors"
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 6: Business Type & Domain Mapping */}
              {currentStep === 6 && (
                <motion.div
                  key="step6"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-gradient-to-br from-blue-600/30 to-purple-600/30 rounded-xl">
                      <Briefcase className="w-6 h-6 text-blue-400" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-white">Business Type & Domain Mapping</h2>
                      <p className="text-sm text-slate-400">Define your business model and service areas</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-3">
                      Business Type *
                    </label>
                    <select
                      value={formData.businessType}
                      onChange={(e) => handleInputChange('businessType', e.target.value)}
                      className="w-full px-4 py-3 bg-slate-800/50 border border-white/10 rounded-lg text-white focus:outline-none focus:border-blue-500 transition-colors"
                    >
                      <option value="">Select your business type</option>
                      {businessTypes.map((type) => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-3">
                      Service Domain Mapping (Select all that apply) *
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {domainOptions.map((domain) => (
                        <motion.button
                          key={domain}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handleDomainToggle(domain)}
                          className={`p-4 rounded-lg border-2 text-left transition-all ${
                            formData.domainMappings.includes(domain)
                              ? 'bg-gradient-to-r from-blue-600/30 to-purple-600/30 border-blue-500 text-white'
                              : 'bg-slate-800/50 border-white/10 text-slate-400 hover:border-white/20'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-sm">{domain}</span>
                            {formData.domainMappings.includes(domain) && (
                              <Check className="w-5 h-5 text-blue-400" />
                            )}
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-3">
                      Your Goals (Select at least one) *
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {goalOptions.map((goal) => (
                        <motion.button
                          key={goal}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handleGoalToggle(goal)}
                          className={`p-4 rounded-lg border-2 text-left transition-all ${
                            formData.goals.includes(goal)
                              ? 'bg-gradient-to-r from-green-600/30 to-emerald-600/30 border-green-500 text-white'
                              : 'bg-slate-800/50 border-white/10 text-slate-400 hover:border-white/20'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-sm">{goal}</span>
                            {formData.goals.includes(goal) && (
                              <Check className="w-5 h-5 text-green-400" />
                            )}
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 7: Review & Edit */}
              {currentStep === 7 && (
                <motion.div
                  key="step7"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-gradient-to-br from-blue-600/30 to-purple-600/30 rounded-xl">
                      <Eye className="w-6 h-6 text-blue-400" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-white">Review Your Information</h2>
                      <p className="text-sm text-slate-400">Review and edit your data before submitting</p>
                    </div>
                  </div>

                  <div className="grid gap-4">
                    {/* Company Info Card */}
                    <motion.div
                      whileHover={{ scale: 1.01 }}
                      className="p-5 bg-slate-800/50 border border-white/10 rounded-lg"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-2">
                          <Building2 className="w-5 h-5 text-blue-400" />
                          <h3 className="font-semibold text-white">Company Information</h3>
                        </div>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleEditStep(1)}
                          className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4 text-blue-400" />
                        </motion.button>
                      </div>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Company Name:</span>
                          <span className="text-white font-medium">{formData.companyName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Industry:</span>
                          <span className="text-white font-medium">{formData.industry}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Company Size:</span>
                          <span className="text-white font-medium">{formData.companySize}</span>
                        </div>
                      </div>
                    </motion.div>

                    {/* Financial Overview Card */}
                    <motion.div
                      whileHover={{ scale: 1.01 }}
                      className="p-5 bg-slate-800/50 border border-white/10 rounded-lg"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-2">
                          <DollarSign className="w-5 h-5 text-green-400" />
                          <h3 className="font-semibold text-white">Financial Overview</h3>
                        </div>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleEditStep(2)}
                          className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4 text-green-400" />
                        </motion.button>
                      </div>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Annual Revenue:</span>
                          <span className="text-white font-medium">{formData.annualRevenue || 'Not selected'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Active Clients:</span>
                          <span className="text-white font-medium">{formData.numberOfClients}</span>
                        </div>
                      </div>
                    </motion.div>

                    {/* Operations Card */}
                    <motion.div
                      whileHover={{ scale: 1.01 }}
                      className="p-5 bg-slate-800/50 border border-white/10 rounded-lg"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-2">
                          <Users className="w-5 h-5 text-purple-400" />
                          <h3 className="font-semibold text-white">Operations</h3>
                        </div>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleEditStep(3)}
                          className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4 text-purple-400" />
                        </motion.button>
                      </div>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Monthly IT Budget:</span>
                          <span className="text-white font-medium">{formData.monthlyBudget || 'Not selected'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Software Licenses:</span>
                          <span className="text-white font-medium">{formData.softwareLicenses}</span>
                        </div>
                      </div>
                    </motion.div>

                    {/* Stock Information Card */}
                    {formData.isPubliclyListed && (
                      <motion.div
                        whileHover={{ scale: 1.01 }}
                        className="p-5 bg-slate-800/50 border border-white/10 rounded-lg"
                      >
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex items-center gap-2">
                            <TrendingUp className="w-5 h-5 text-blue-400" />
                            <h3 className="font-semibold text-white">Stock Information</h3>
                          </div>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleEditStep(4)}
                            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                          >
                            <Edit2 className="w-4 h-4 text-blue-400" />
                          </motion.button>
                        </div>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-slate-400">Stock Symbol:</span>
                            <span className="text-white font-medium">{formData.stockSymbol}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Stock Exchange:</span>
                            <span className="text-white font-medium">{formData.stockExchange}</span>
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {/* Revenue & Expenses Card */}
                    <motion.div
                      whileHover={{ scale: 1.01 }}
                      className="p-5 bg-slate-800/50 border border-white/10 rounded-lg"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-2">
                          <DollarSign className="w-5 h-5 text-emerald-400" />
                          <h3 className="font-semibold text-white">Revenue & Expenses</h3>
                        </div>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleEditStep(5)}
                          className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4 text-emerald-400" />
                        </motion.button>
                      </div>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-green-400">Service Revenue:</span>
                          <span className="text-white font-medium">${formData.serviceRevenue ? Number(formData.serviceRevenue).toLocaleString() : '0'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-green-400">Sales Revenue:</span>
                          <span className="text-white font-medium">${formData.salesRevenue ? Number(formData.salesRevenue).toLocaleString() : '0'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-blue-400">Interest Income:</span>
                          <span className="text-white font-medium">${formData.interestRevenue ? Number(formData.interestRevenue).toLocaleString() : '0'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-blue-400">Rental Income:</span>
                          <span className="text-white font-medium">${formData.rentRevenue ? Number(formData.rentRevenue).toLocaleString() : '0'}</span>
                        </div>
                        <div className="flex justify-between border-t border-white/10 pt-2 mt-2">
                          <span className="text-red-400">Operating Expenses:</span>
                          <span className="text-white font-medium">${formData.operatingExpenses ? Number(formData.operatingExpenses).toLocaleString() : '0'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-red-400">Personal Expenses:</span>
                          <span className="text-white font-medium">${formData.personalExpenses ? Number(formData.personalExpenses).toLocaleString() : '0'}</span>
                        </div>
                      </div>
                    </motion.div>

                    {/* Business Classification Card */}
                    <motion.div
                      whileHover={{ scale: 1.01 }}
                      className="p-5 bg-slate-800/50 border border-white/10 rounded-lg"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-2">
                          <Briefcase className="w-5 h-5 text-orange-400" />
                          <h3 className="font-semibold text-white">Business Classification</h3>
                        </div>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleEditStep(6)}
                          className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4 text-orange-400" />
                        </motion.button>
                      </div>
                      <div className="space-y-3 text-sm">
                        <div>
                          <span className="text-slate-400 block mb-1">Business Type:</span>
                          <span className="text-white font-medium">{formData.businessType}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block mb-2">Service Domains:</span>
                          <div className="flex flex-wrap gap-2">
                            {formData.domainMappings.map((domain) => (
                              <span
                                key={domain}
                                className="px-3 py-1 bg-blue-600/30 border border-blue-500/50 rounded-full text-xs text-blue-300"
                              >
                                {domain}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div>
                          <span className="text-slate-400 block mb-2">Goals:</span>
                          <div className="flex flex-wrap gap-2">
                            {formData.goals.map((goal) => (
                              <span
                                key={goal}
                                className="px-3 py-1 bg-green-600/30 border border-green-500/50 rounded-full text-xs text-green-300"
                              >
                                {goal}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </div>

                  {/* Summary Stats */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="mt-6 p-5 bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/30 rounded-lg"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <Check className="w-5 h-5 text-green-400" />
                      <h3 className="font-semibold text-white">All Set!</h3>
                    </div>
                    <p className="text-sm text-slate-300">
                      Review your information above. If everything looks correct, click "Complete Setup" to finish your profile.
                      You can edit any section by clicking the edit icon.
                    </p>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-8 pt-6 border-t border-white/10">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handlePrevious}
                disabled={currentStep === 1}
                className="flex items-center gap-2 px-6 py-3 bg-slate-800/50 text-white rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-800"
              >
                <ArrowLeft className="w-4 h-4" />
                Previous
              </motion.button>

              {currentStep === 6 ? (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleReview}
                  disabled={!isStepValid()}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:from-blue-700 hover:to-purple-700"
                >
                  Review & Submit
                  <Eye className="w-4 h-4" />
                </motion.button>
              ) : currentStep === 7 ? (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSubmit}
                  disabled={!isStepValid() || loading}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:from-blue-700 hover:to-purple-700"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Setting up...
                    </>
                  ) : (
                    <>
                      Complete Setup
                      <Check className="w-4 h-4" />
                    </>
                  )}
                </motion.button>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleNext}
                  disabled={!isStepValid()}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:from-blue-700 hover:to-purple-700"
                >
                  Next
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              )}
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <AuthWrapper>
      <OnboardingContent />
    </AuthWrapper>
  );
}
