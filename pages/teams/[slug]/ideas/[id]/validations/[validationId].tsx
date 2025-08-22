import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useTranslation } from 'next-i18next';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { 
  CheckIcon,
  XMarkIcon,
  PlusIcon,
  ArrowLeftIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

import { Card, Loading } from '@/components/shared';
import { NextPageWithLayout } from 'types';
import useTeam from 'hooks/useTeam';

interface ValidationStep {
  id: string;
  name: string;
  completed: boolean;
  notes?: string;
}

interface Validation {
  id: string;
  name: string;
  description?: string;
  status: string;
  score?: number;
  problemValidation?: {
    steps: ValidationStep[];
    questions: string[];
  };
  marketSize?: any;
  competitorAnalysis?: any;
  targetCustomers?: any;
  solutionValidation?: any;
  revenueModel?: any;
  createdAt: string;
  updatedAt: string;
  idea: {
    id: string;
    title: string;
  };
}

const getStatusColor = (status: string) => {
  const colors = {
    NOT_STARTED: 'badge-ghost',
    IN_PROGRESS: 'badge-warning',
    COMPLETED: 'badge-success',
    NEEDS_REVISION: 'badge-error',
  };
  return colors[status as keyof typeof colors] || 'badge-neutral';
};

const ValidationDetailPage: NextPageWithLayout = () => {
  const router = useRouter();
  const { t } = useTranslation('common');
  const { team, isLoading: teamLoading } = useTeam();
  const [validation, setValidation] = useState<Validation | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { id, validationId } = router.query;

  useEffect(() => {
    if (team && validationId) {
      fetchValidation();
    }
  }, [team, validationId]);

  const fetchValidation = async () => {
    if (!team || !validationId) return;
    
    setLoading(true);
    try {
      const response = await fetch(`/api/validations/${validationId}`);
      if (response.ok) {
        const data = await response.json();
        setValidation(data);
      } else if (response.status === 404) {
        toast.error('Validation not found');
        router.push(`/teams/${team.slug}/ideas/${id}`);
      } else {
        toast.error('Failed to fetch validation details');
      }
    } catch (error) {
      toast.error('An error occurred while fetching validation details');
      console.error('Fetch validation error:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateValidation = async (updates: Partial<Validation>) => {
    if (!validation) return;

    setSaving(true);
    try {
      const response = await fetch(`/api/validations/${validation.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      if (response.ok) {
        const updatedValidation = await response.json();
        setValidation(updatedValidation);
        toast.success('Validation updated successfully');
      } else {
        const error = await response.json();
        toast.error(error.message || 'Failed to update validation');
      }
    } catch (error) {
      toast.error('An error occurred while updating validation');
      console.error('Update validation error:', error);
    } finally {
      setSaving(false);
    }
  };

  const toggleStepCompletion = (stepId: string) => {
    if (!validation?.problemValidation?.steps) return;

    const updatedSteps = validation.problemValidation.steps.map(step => 
      step.id === stepId ? { ...step, completed: !step.completed } : step
    );

    const completedSteps = updatedSteps.filter(step => step.completed).length;
    const totalSteps = updatedSteps.length;
    const newScore = Math.round((completedSteps / totalSteps) * 10);
    
    let newStatus = validation.status;
    if (completedSteps === 0) {
      newStatus = 'NOT_STARTED';
    } else if (completedSteps === totalSteps) {
      newStatus = 'COMPLETED';
    } else {
      newStatus = 'IN_PROGRESS';
    }

    updateValidation({
      problemValidation: {
        ...validation.problemValidation,
        steps: updatedSteps,
      },
      score: newScore,
      status: newStatus,
    });
  };

  const updateStepNotes = (stepId: string, notes: string) => {
    if (!validation?.problemValidation?.steps) return;

    const updatedSteps = validation.problemValidation.steps.map(step => 
      step.id === stepId ? { ...step, notes } : step
    );

    updateValidation({
      problemValidation: {
        ...validation.problemValidation,
        steps: updatedSteps,
      },
    });
  };

  if (teamLoading || loading) {
    return <Loading />;
  }

  if (!team || !validation) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Validation Not Found</h2>
          <p className="text-gray-600 mb-4">The requested validation does not exist or you don't have access.</p>
          <button 
            onClick={() => router.push(`/teams/${team?.slug}/ideas/${id}`)}
            className="btn btn-primary"
          >
            Back to Idea
          </button>
        </div>
      </div>
    );
  }

  const completedSteps = validation.problemValidation?.steps?.filter(step => step.completed).length || 0;
  const totalSteps = validation.problemValidation?.steps?.length || 0;
  const progressPercent = totalSteps > 0 ? (completedSteps / totalSteps) * 100 : 0;

  return (
    <div className="max-w-5xl mx-auto py-8 px-4">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <Link 
            href={`/teams/${team.slug}/ideas/${id}/validate`}
            className="btn btn-ghost btn-sm gap-2"
          >
            <ArrowLeftIcon className="w-4 h-4" />
            Back to Validation
          </Link>
        </div>
        
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">{validation.name}</h1>
            <p className="text-gray-600 mb-4">
              for <Link href={`/teams/${team.slug}/ideas/${id}`} className="text-primary hover:underline">
                {validation.idea.title}
              </Link>
            </p>
            {validation.description && (
              <p className="text-gray-600 mb-4">{validation.description}</p>
            )}
          </div>
          <div className="text-right">
            <span className={`badge ${getStatusColor(validation.status)} mb-2`}>
              {validation.status.replace('_', ' ').toLowerCase()}
            </span>
            {validation.score !== undefined && (
              <div className="text-2xl font-bold text-primary">
                {validation.score}/10
              </div>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        {totalSteps > 0 && (
          <Card>
            <Card.Body>
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium">Progress</span>
                <span className="text-sm text-gray-600">{completedSteps}/{totalSteps} steps completed</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-primary h-2 rounded-full transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                ></div>
              </div>
            </Card.Body>
          </Card>
        )}
      </div>

      {/* Problem-Solution Fit Validation */}
      {validation.problemValidation && (
        <div className="space-y-6">
          <Card>
            <Card.Body>
              <h3 className="text-xl font-semibold mb-6">Validation Steps</h3>
              <div className="space-y-4">
                {validation.problemValidation.steps.map((step, index) => (
                  <div key={step.id} className="border rounded-lg p-4">
                    <div className="flex items-start gap-4">
                      <button
                        onClick={() => toggleStepCompletion(step.id)}
                        className={`mt-1 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                          step.completed 
                            ? 'bg-success border-success text-white' 
                            : 'border-gray-300 hover:border-primary'
                        }`}
                        disabled={saving}
                      >
                        {step.completed && <CheckIcon className="w-4 h-4" />}
                      </button>
                      
                      <div className="flex-1">
                        <h4 className={`font-medium mb-2 ${step.completed ? 'line-through text-gray-500' : ''}`}>
                          {index + 1}. {step.name}
                        </h4>
                        
                        <textarea
                          placeholder="Add your notes, findings, or observations for this step..."
                          value={step.notes || ''}
                          onChange={(e) => updateStepNotes(step.id, e.target.value)}
                          className="textarea textarea-bordered w-full h-20 text-sm"
                          disabled={saving}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card.Body>
          </Card>

          {/* Validation Questions */}
          <Card>
            <Card.Body>
              <h3 className="text-xl font-semibold mb-6">Key Questions to Answer</h3>
              <div className="space-y-3">
                {validation.problemValidation.questions.map((question, index) => (
                  <div key={index} className="p-4 bg-gray-50 rounded-lg">
                    <div className="font-medium text-gray-700 mb-2">
                      Q{index + 1}: {question}
                    </div>
                    <textarea
                      placeholder="Write your answer based on research and findings..."
                      className="textarea textarea-bordered w-full h-16 text-sm"
                      disabled={saving}
                    />
                  </div>
                ))}
              </div>
            </Card.Body>
          </Card>

          {/* Actions */}
          <div className="flex gap-4 justify-end">
            <button
              onClick={() => router.push(`/teams/${team.slug}/ideas/${id}/validate`)}
              className="btn btn-outline"
            >
              Back to Validations
            </button>
            
            <button
              onClick={() => {
                if (validation.status === 'COMPLETED') {
                  toast.success('Validation completed successfully!');
                  router.push(`/teams/${team.slug}/ideas/${id}`);
                } else {
                  toast.info('Complete all steps to finish validation');
                }
              }}
              className="btn btn-primary"
              disabled={validation.status !== 'COMPLETED'}
            >
              {validation.status === 'COMPLETED' ? 'Finish Validation' : 'Complete All Steps First'}
            </button>
          </div>
        </div>
      )}

      {/* Other validation types can be added here */}
      {!validation.problemValidation && (
        <Card>
          <Card.Body className="text-center py-16">
            <h3 className="text-xl font-semibold mb-2">Validation Framework Coming Soon</h3>
            <p className="text-gray-600 mb-6">
              This validation type is not yet implemented. Please check back later or contact support.
            </p>
            <Link 
              href={`/teams/${team.slug}/ideas/${id}/validate`}
              className="btn btn-primary"
            >
              Back to Validations
            </Link>
          </Card.Body>
        </Card>
      )}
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

export default ValidationDetailPage;