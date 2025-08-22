import { useState } from 'react';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import toast from 'react-hot-toast';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';

import { Card } from '@/components/shared';
import { NextPageWithLayout } from 'types';
import useTeam from 'hooks/useTeam';

const industries = [
  'TECHNOLOGY',
  'HEALTHCARE', 
  'FINTECH',
  'ECOMMERCE',
  'EDUCATION',
  'ENTERPRISE',
  'CONSUMER',
  'SAAS',
  'MARKETPLACE',
  'OTHER'
];

const stages = [
  'CONCEPT',
  'VALIDATION',
  'PROTOTYPE', 
  'MVP',
  'GROWTH'
];

const validationSchema = Yup.object({
  title: Yup.string()
    .required('Title is required')
    .min(3, 'Title must be at least 3 characters')
    .max(100, 'Title must be less than 100 characters'),
  description: Yup.string()
    .required('Description is required')
    .min(10, 'Description must be at least 10 characters')
    .max(1000, 'Description must be less than 1000 characters'),
  problemStatement: Yup.string()
    .required('Problem statement is required')
    .min(10, 'Problem statement must be at least 10 characters'),
  solutionDescription: Yup.string()
    .required('Solution description is required')
    .min(10, 'Solution description must be at least 10 characters'),
  targetMarket: Yup.string()
    .required('Target market is required')
    .min(10, 'Target market must be at least 10 characters'),
  valueProposition: Yup.string()
    .required('Value proposition is required')
    .min(10, 'Value proposition must be at least 10 characters'),
  industry: Yup.string()
    .required('Industry is required')
    .oneOf(industries),
  stage: Yup.string()
    .required('Stage is required')
    .oneOf(stages),
});

const NewIdeaPage: NextPageWithLayout = () => {
  const router = useRouter();
  const { t } = useTranslation('common');
  const { team } = useTeam();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (values: any) => {
    if (!team) {
      toast.error('Please select a team first');
      return;
    }

    setIsSubmitting(true);
    
    try {
      const response = await fetch('/api/ideas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...values,
          teamId: team.id,
        }),
      });

      if (response.ok) {
        const idea = await response.json();
        toast.success('Startup idea created successfully!');
        router.push(`/teams/${team.slug}/ideas/${idea.id}`);
      } else {
        const error = await response.json();
        toast.error(error.message || 'Failed to create idea');
      }
    } catch (error) {
      toast.error('An error occurred while creating the idea');
      console.error('Create idea error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!team) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">No Team Selected</h2>
          <p className="text-gray-600 mb-4">Please select or create a team to continue.</p>
          <button 
            onClick={() => router.push('/teams')}
            className="btn btn-primary"
          >
            Go to Teams
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Submit Your Startup Idea</h1>
        <p className="text-gray-600">
          Share your startup concept and begin the validation journey. Provide as much detail as possible to get better insights.
        </p>
      </div>

      <Card>
        <Card.Body>
          <Formik
            initialValues={{
              title: '',
              description: '',
              problemStatement: '',
              solutionDescription: '',
              targetMarket: '',
              valueProposition: '',
              businessModel: '',
              revenueStreams: '',
              keyMetrics: '',
              industry: 'TECHNOLOGY',
              stage: 'CONCEPT',
              tags: '',
            }}
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
          >
            {({ isSubmitting: formikSubmitting, values, setFieldValue }) => (
              <Form className="space-y-6">
                {/* Basic Information */}
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold">Basic Information</h3>
                  
                  <div>
                    <label className="label">
                      <span className="label-text font-medium">Idea Title *</span>
                    </label>
                    <Field
                      name="title"
                      type="text"
                      className="input input-bordered w-full"
                      placeholder="e.g., AI-powered customer support platform"
                    />
                    <ErrorMessage name="title" component="div" className="text-error text-sm mt-1" />
                  </div>

                  <div>
                    <label className="label">
                      <span className="label-text font-medium">Description *</span>
                    </label>
                    <Field
                      name="description"
                      as="textarea"
                      className="textarea textarea-bordered w-full h-24"
                      placeholder="Provide a brief overview of your startup idea..."
                    />
                    <ErrorMessage name="description" component="div" className="text-error text-sm mt-1" />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="label">
                        <span className="label-text font-medium">Industry *</span>
                      </label>
                      <Field
                        name="industry"
                        as="select"
                        className="select select-bordered w-full"
                      >
                        {industries.map((industry) => (
                          <option key={industry} value={industry}>
                            {industry.charAt(0) + industry.slice(1).toLowerCase()}
                          </option>
                        ))}
                      </Field>
                      <ErrorMessage name="industry" component="div" className="text-error text-sm mt-1" />
                    </div>

                    <div>
                      <label className="label">
                        <span className="label-text font-medium">Current Stage *</span>
                      </label>
                      <Field
                        name="stage"
                        as="select"
                        className="select select-bordered w-full"
                      >
                        {stages.map((stage) => (
                          <option key={stage} value={stage}>
                            {stage.charAt(0) + stage.slice(1).toLowerCase()}
                          </option>
                        ))}
                      </Field>
                      <ErrorMessage name="stage" component="div" className="text-error text-sm mt-1" />
                    </div>
                  </div>
                </div>

                {/* Problem & Solution */}
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold">Problem & Solution</h3>
                  
                  <div>
                    <label className="label">
                      <span className="label-text font-medium">Problem Statement *</span>
                    </label>
                    <Field
                      name="problemStatement"
                      as="textarea"
                      className="textarea textarea-bordered w-full h-24"
                      placeholder="What specific problem are you solving? Who experiences this problem?"
                    />
                    <ErrorMessage name="problemStatement" component="div" className="text-error text-sm mt-1" />
                  </div>

                  <div>
                    <label className="label">
                      <span className="label-text font-medium">Solution Description *</span>
                    </label>
                    <Field
                      name="solutionDescription"
                      as="textarea"
                      className="textarea textarea-bordered w-full h-24"
                      placeholder="How does your solution address the problem? What makes it unique?"
                    />
                    <ErrorMessage name="solutionDescription" component="div" className="text-error text-sm mt-1" />
                  </div>

                  <div>
                    <label className="label">
                      <span className="label-text font-medium">Value Proposition *</span>
                    </label>
                    <Field
                      name="valueProposition"
                      as="textarea"
                      className="textarea textarea-bordered w-full h-20"
                      placeholder="What value do you provide to customers? Why should they choose you?"
                    />
                    <ErrorMessage name="valueProposition" component="div" className="text-error text-sm mt-1" />
                  </div>
                </div>

                {/* Market & Business Model */}
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold">Market & Business Model</h3>
                  
                  <div>
                    <label className="label">
                      <span className="label-text font-medium">Target Market *</span>
                    </label>
                    <Field
                      name="targetMarket"
                      as="textarea"
                      className="textarea textarea-bordered w-full h-20"
                      placeholder="Who are your target customers? Define your ideal customer profile."
                    />
                    <ErrorMessage name="targetMarket" component="div" className="text-error text-sm mt-1" />
                  </div>

                  <div>
                    <label className="label">
                      <span className="label-text font-medium">Business Model</span>
                    </label>
                    <Field
                      name="businessModel"
                      as="textarea"
                      className="textarea textarea-bordered w-full h-20"
                      placeholder="How will your business operate? B2B, B2C, marketplace, etc."
                    />
                  </div>

                  <div>
                    <label className="label">
                      <span className="label-text font-medium">Revenue Streams</span>
                    </label>
                    <Field
                      name="revenueStreams"
                      as="textarea"
                      className="textarea textarea-bordered w-full h-20"
                      placeholder="How will you make money? Subscription, one-time payment, commission, etc."
                    />
                  </div>

                  <div>
                    <label className="label">
                      <span className="label-text font-medium">Key Metrics</span>
                    </label>
                    <Field
                      name="keyMetrics"
                      as="textarea"
                      className="textarea textarea-bordered w-full h-20"
                      placeholder="What metrics will you track to measure success?"
                    />
                  </div>

                  <div>
                    <label className="label">
                      <span className="label-text font-medium">Tags</span>
                    </label>
                    <Field
                      name="tags"
                      type="text"
                      className="input input-bordered w-full"
                      placeholder="Add tags separated by commas (e.g., AI, B2B, SaaS)"
                    />
                  </div>
                </div>

                <div className="flex gap-4 pt-6">
                  <button
                    type="button"
                    onClick={() => router.back()}
                    className="btn btn-outline"
                    disabled={isSubmitting || formikSubmitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={isSubmitting || formikSubmitting}
                  >
                    {isSubmitting || formikSubmitting ? (
                      <span className="loading loading-spinner loading-sm"></span>
                    ) : null}
                    Create Idea
                  </button>
                </div>
              </Form>
            )}
          </Formik>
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

export default NewIdeaPage;