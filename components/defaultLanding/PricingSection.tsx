import { CheckIcon } from '@heroicons/react/20/solid';
import { useTranslation } from 'next-i18next';
import { Button, Card } from 'react-daisyui';
import Link from 'next/link';

import plans from './data/pricing.json';

const PricingSection = () => {
  const { t } = useTranslation('common');
  return (
    <section className="py-20 px-2">
      <div className="flex flex-col justify-center space-y-12 max-w-7xl mx-auto">
        <div className="text-center">
          <h2 className="text-4xl font-bold normal-case mb-4">
            Simple, Transparent Pricing
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            Start validating your ideas for free. Upgrade when you're ready to scale your validation process.
          </p>
        </div>
        <div className="flex items-center justify-center">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3 max-w-5xl">
            {plans.map((plan: any, index) => {
              return (
                <Card
                  key={`plan-${index}`}
                  className={`relative bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl transition-shadow border-0 ${
                    plan.popular ? 'ring-2 ring-primary scale-105' : ''
                  }`}
                >
                  {plan.popular && (
                    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                      <span className="bg-primary text-white px-4 py-1 rounded-full text-sm font-medium">
                        Most Popular
                      </span>
                    </div>
                  )}
                  <Card.Body className="p-6">
                    <div className="text-center">
                      <h3 className="text-xl font-semibold mb-2">{plan.name}</h3>
                      <div className="mb-4">
                        <span className="text-4xl font-bold">{plan.currency}{plan.amount}</span>
                        <span className="text-gray-600 dark:text-gray-300">/{plan.duration}</span>
                      </div>
                      <p className="text-gray-600 dark:text-gray-300 mb-6">{plan.description}</p>
                    </div>
                    <div className="mt-6">
                      <ul className="flex flex-col space-y-3">
                        {plan.benefits.map(
                          (benefit: string, itemIndex: number) => {
                            return (
                              <li
                                key={`plan-${index}-benefit-${itemIndex}`}
                                className="flex items-start"
                              >
                                <CheckIcon className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                                <span className="ml-3 text-sm">{benefit}</span>
                              </li>
                            );
                          }
                        )}
                      </ul>
                    </div>
                  </Card.Body>
                  <Card.Actions className="justify-center p-6 pt-0">
                    <Link href="/auth/join" className="w-full">
                      <Button
                        color={plan.popular ? "primary" : "ghost"}
                        className="w-full rounded-md"
                        size="md"
                      >
                        {plan.amount === "0" ? "Get Started Free" : "Choose Plan"}
                      </Button>
                    </Link>
                  </Card.Actions>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
