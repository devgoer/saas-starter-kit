import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useTranslation } from 'next-i18next';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { 
  CheckCircleIcon,
  PlayIcon,
  ArrowRightIcon,
  LightBulbIcon,
  ChartBarIcon,
  UserGroupIcon,
  TrophyIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

import { Card, Loading } from '@/components/shared';
import { NextPageWithLayout } from 'types';
import useTeam from 'hooks/useTeam';

interface ValidationFramework {
  id: string;
  name: string;
  description: string;
  icon: any;
  estimatedTime: string;
  difficulty: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  category: 'PROBLEM' | 'SOLUTION' | 'MARKET' | 'BUSINESS';
  steps: string[];
  completed?: boolean;
  score?: number;
}

const validationFrameworks: ValidationFramework[] = [
  {
    id: 'problem-solution-fit',
    name: 'Problem-Solution Fit',
    description: 'Validate that your solution actually solves a real problem that people are willing to pay for.',
    icon: CheckCircleIcon,
    estimatedTime: '1-2 weeks',
    difficulty: 'BEGINNER',
    category: 'PROBLEM',
    steps: [
      'Define the problem clearly',
      'Identify your target customers',
      'Conduct customer interviews',
      'Validate problem urgency',
      'Test initial solution concept'
    ],
  },
  {
    id: 'market-size-analysis',
    name: 'Market Size Analysis',
    description: 'Assess the total addressable market (TAM), serviceable addressable market (SAM), and serviceable obtainable market (SOM).',
    icon: ChartBarIcon,
    estimatedTime: '3-5 days',
    difficulty: 'INTERMEDIATE',
    category: 'MARKET',
    steps: [
      'Research total addressable market (TAM)',
      'Define serviceable addressable market (SAM)',
      'Calculate serviceable obtainable market (SOM)',
      'Analyze market growth trends',
      'Identify market segments'
    ],
  },
  {
    id: 'competitive-analysis',
    name: 'Competitive Analysis',
    description: 'Identify and analyze your direct and indirect competitors to understand your differentiation.',
    icon: TrophyIcon,
    estimatedTime: '1 week',
    difficulty: 'INTERMEDIATE',
    category: 'MARKET',
    steps: [
      'Identify direct competitors',
      'Map indirect competitors',
      'Analyze competitor features',
      'Assess pricing strategies',
      'Define your unique value proposition'
    ],
  },
  {
    id: 'customer-discovery',
    name: 'Customer Discovery',
    description: 'Conduct structured interviews and surveys to validate customer needs and behaviors.',
    icon: UserGroupIcon,
    estimatedTime: '2-3 weeks',
    difficulty: 'BEGINNER',
    category: 'PROBLEM',
    steps: [
      'Create customer persona hypotheses',
      'Design interview questions',
      'Conduct customer interviews',
      'Analyze feedback patterns',
      'Refine customer segments'
    ],
  },
  {
    id: 'mvp-validation',
    name: 'MVP Validation',
    description: 'Test your minimum viable product with real users to validate product-market fit.',
    icon: LightBulbIcon,
    estimatedTime: '3-4 weeks',
    difficulty: 'ADVANCED',
    category: 'SOLUTION',
    steps: [
      'Define MVP features',
      'Build or prototype MVP',
      'Recruit beta users',
      'Collect usage data',
      'Iterate based on feedback'
    ],
  },
  {
    id: 'business-model-validation',
    name: 'Business Model Validation',
    description: 'Test your revenue model, pricing strategy, and unit economics assumptions.',
    icon: ChartBarIcon,
    estimatedTime: '2 weeks',
    difficulty: 'ADVANCED',
    category: 'BUSINESS',
    steps: [
      'Define revenue streams',
      'Test pricing strategies',
      'Calculate unit economics',
      'Validate payment willingness',
      'Project financial scenarios'
    ],
  },
];

const getDifficultyColor = (difficulty: string) => {
  const colors = {
    BEGINNER: 'badge-success',
    INTERMEDIATE: 'badge-warning',
    ADVANCED: 'badge-error',
  };
  return colors[difficulty as keyof typeof colors] || 'badge-neutral';
};

const getCategoryColor = (category: string) => {
  const colors = {
    PROBLEM: 'badge-primary',
    SOLUTION: 'badge-secondary',
    MARKET: 'badge-accent',
    BUSINESS: 'badge-info',
  };
  return colors[category as keyof typeof colors] || 'badge-neutral';
};

interface StartupIdea {
  id: string;
  title: string;
  stage: string;
  validations: Array<{
    id: string;
    name: string;
    status: string;
    score?: number;
  }>;
}

const ValidateIdeaPage: NextPageWithLayout = () => {
  const router = useRouter();
  const { t } = useTranslation('common');
  const { team, isLoading: teamLoading } = useTeam();
  const [idea, setIdea] = useState<StartupIdea | null>(null);
  const [loading, setLoading] = useState(true);
  const { id } = router.query;

  useEffect(() => {
    if (team && id) {
      fetchIdea();
    }
  }, [team, id]);

  const fetchIdea = async () => {
    if (!team || !id) return;
    
    setLoading(true);
    try {
      const response = await fetch(`/api/ideas/${id}?teamId=${team.id}`);
      if (response.ok) {
        const data = await response.json();
        setIdea(data);
      } else {
        toast.error('Failed to fetch idea details');
        router.push(`/teams/${team.slug}/ideas`);
      }
    } catch (error) {
      toast.error('An error occurred while fetching idea details');
      console.error('Fetch idea error:', error);
    } finally {
      setLoading(false);
    }
  };

  const startValidation = async (frameworkId: string) => {
    if (!idea || !team) return;

    try {
      const response = await fetch('/api/validations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ideaId: idea.id,
          name: validationFrameworks.find(f => f.id === frameworkId)?.name,
          type: frameworkId,
        }),
      });

      if (response.ok) {
        const validation = await response.json();
        toast.success('Validation started successfully!');
        router.push(`/teams/${team.slug}/ideas/${idea.id}/validations/${validation.id}`);
      } else {
        const error = await response.json();
        toast.error(error.message || 'Failed to start validation');
      }
    } catch (error) {
      toast.error('An error occurred while starting validation');
      console.error('Start validation error:', error);
    }
  };

  if (teamLoading || loading) {
    return <Loading />;
  }

  if (!team || !idea) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Idea Not Found</h2>
          <p className="text-gray-600 mb-4">The requested idea does not exist or you don't have access.</p>
          <button 
            onClick={() => router.push(`/teams/${team?.slug}/ideas`)}
            className="btn btn-primary"
          >
            Back to Ideas
          </button>
        </div>
      </div>
    );
  }

  // Get completed validations for this idea
  const completedValidations = idea.validations.filter(v => v.status === 'COMPLETED');
  const completedValidationNames = completedValidations.map(v => v.name);

  // Add completion status to frameworks
  const frameworksWithStatus = validationFrameworks.map(framework => ({
    ...framework,
    completed: completedValidationNames.includes(framework.name),
    score: idea.validations.find(v => v.name === framework.name)?.score,
  }));

  // Calculate progress
  const totalFrameworks = validationFrameworks.length;
  const completedCount = completedValidations.length;
  const progressPercent = (completedCount / totalFrameworks) * 100;

  return (
    <div className="max-w-7xl mx-auto py-8 px-4">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <Link 
            href={`/teams/${team.slug}/ideas/${idea.id}`}
            className="btn btn-ghost btn-sm"
          >
            ← Back to Idea
          </Link>
        </div>
        <h1 className="text-3xl font-bold mb-2">Validate: {idea.title}</h1>
        <p className="text-gray-600 mb-6">
          Choose validation frameworks to systematically test your startup assumptions. 
          Start with problem validation and progress through market and business model validation.
        </p>

        {/* Progress Overview */}
        <Card>
          <Card.Body>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold">Validation Progress</h3>
              <span className="text-2xl font-bold text-primary">
                {completedCount}/{totalFrameworks}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
              <div 
                className="bg-primary h-3 rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-sm text-gray-600">
              <span>{progressPercent.toFixed(0)}% Complete</span>
              <span>
                {completedCount > 0 && (
                  <>Average Score: {(completedValidations.reduce((sum, v) => sum + (v.score || 0), 0) / completedCount).toFixed(1)}/10</>
                )}
              </span>
            </div>
          </Card.Body>
        </Card>
      </div>

      {/* Validation Frameworks */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {frameworksWithStatus.map((framework) => {
          const Icon = framework.icon;
          
          return (
            <Card key={framework.id} className={`hover:shadow-lg transition-shadow ${framework.completed ? 'ring-2 ring-success' : ''}`}>
              <Card.Body>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${framework.completed ? 'bg-success text-white' : 'bg-primary/10 text-primary'}`}>
                      {framework.completed ? (
                        <CheckCircleIcon className="w-6 h-6" />
                      ) : (
                        <Icon className="w-6 h-6" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{framework.name}</h3>
                      {framework.completed && framework.score && (
                        <div className="text-sm text-success font-medium">
                          Score: {framework.score}/10
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <p className="text-gray-600 text-sm mb-4">
                  {framework.description}
                </p>

                <div className="flex flex-wrap gap-2 mb-4">
                  <span className={`badge badge-sm ${getCategoryColor(framework.category)}`}>
                    {framework.category}
                  </span>
                  <span className={`badge badge-sm ${getDifficultyColor(framework.difficulty)}`}>
                    {framework.difficulty}
                  </span>
                  <span className="badge badge-sm badge-ghost">
                    {framework.estimatedTime}
                  </span>
                </div>

                <div className="mb-4">
                  <h4 className="font-medium text-sm mb-2">Steps:</h4>
                  <ul className="text-xs text-gray-600 space-y-1">
                    {framework.steps.slice(0, 3).map((step, index) => (
                      <li key={index} className="flex items-center gap-2">
                        <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
                        {step}
                      </li>
                    ))}
                    {framework.steps.length > 3 && (
                      <li className="text-gray-400">+{framework.steps.length - 3} more steps</li>
                    )}
                  </ul>
                </div>

                <div className="mt-auto pt-4 border-t">
                  {framework.completed ? (
                    <div className="flex gap-2">
                      <button 
                        className="btn btn-success btn-sm flex-1"
                        disabled
                      >
                        <CheckCircleIcon className="w-4 h-4" />
                        Completed
                      </button>
                      <Link 
                        href={`/teams/${team.slug}/ideas/${idea.id}/validations/${idea.validations.find(v => v.name === framework.name)?.id}`}
                        className="btn btn-outline btn-sm"
                      >
                        View Results
                      </Link>
                    </div>
                  ) : (
                    <button 
                      onClick={() => startValidation(framework.id)}
                      className="btn btn-primary btn-sm w-full gap-2"
                    >
                      <PlayIcon className="w-4 h-4" />
                      Start Validation
                    </button>
                  )}
                </div>
              </Card.Body>
            </Card>
          );
        })}
      </div>

      {/* Recommendations */}
      <Card className="mt-8">
        <Card.Body>
          <h3 className="text-xl font-semibold mb-4">Recommended Next Steps</h3>
          <div className="space-y-3">
            {completedCount === 0 && (
              <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                <LightBulbIcon className="w-5 h-5 text-blue-600" />
                <div>
                  <div className="font-medium text-blue-900">Start with Problem-Solution Fit</div>
                  <div className="text-sm text-blue-700">
                    Begin by validating that you're solving a real problem before moving to market analysis.
                  </div>
                </div>
              </div>
            )}
            {completedCount > 0 && completedCount < 3 && (
              <div className="flex items-center gap-3 p-3 bg-yellow-50 rounded-lg">
                <ChartBarIcon className="w-5 h-5 text-yellow-600" />
                <div>
                  <div className="font-medium text-yellow-900">Continue with Market Validation</div>
                  <div className="text-sm text-yellow-700">
                    Great progress! Now focus on market size analysis and competitive research.
                  </div>
                </div>
              </div>
            )}
            {completedCount >= 3 && completedCount < totalFrameworks && (
              <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                <TrophyIcon className="w-5 h-5 text-green-600" />
                <div>
                  <div className="font-medium text-green-900">Validate Your Business Model</div>
                  <div className="text-sm text-green-700">
                    Excellent work! Now test your business model and revenue assumptions.
                  </div>
                </div>
              </div>
            )}
            {completedCount === totalFrameworks && (
              <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg">
                <CheckCircleIcon className="w-5 h-5 text-purple-600" />
                <div>
                  <div className="font-medium text-purple-900">Validation Complete!</div>
                  <div className="text-sm text-purple-700">
                    Congratulations! You've completed all validation frameworks. Time to build or iterate!
                  </div>
                </div>
              </div>
            )}
          </div>
        </Card.Body>
      </Card>
    </div>
  );
};

export const getServerSideProps = async (context: GetServerSidePropsContext) => {
  const { locale } = context;

  return {
    props: {
      ...(locale ? await serverSideTranslations(locale, ['common']) : {}),
    },
  };
};

export default ValidateIdeaPage;