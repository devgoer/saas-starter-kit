import { useTranslation } from 'next-i18next';
import Link from 'next/link';

import faqs from './data/faq.json';

const FAQSection = () => {
  const { t } = useTranslation('common');
  return (
    <section className="py-20 px-2 bg-gray-50 dark:bg-gray-900">
      <div className="flex flex-col justify-center space-y-12 max-w-4xl mx-auto">
        <div className="text-center">
          <h2 className="text-4xl font-bold normal-case mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            Everything you need to know about startup idea validation
          </p>
        </div>
        <div className="space-y-4">
          {faqs.map((faq, index) => {
            return (
              <div 
                key={index} 
                className="collapse collapse-plus bg-white dark:bg-gray-800 shadow-sm"
              >
                <input type="radio" name="faq-accordion" />
                <div className="collapse-title text-lg font-medium">
                  {faq.question}
                </div>
                <div className="collapse-content">
                  <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
        <div className="text-center">
          <p className="text-gray-600 dark:text-gray-300 mb-4">
            Still have questions? We're here to help.
          </p>
          <Link href="/contact" className="btn btn-outline">
            Contact Support
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
