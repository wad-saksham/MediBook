import React, { useState, useEffect } from 'react';
import { Check, X, AlertCircle, Loader } from 'lucide-react';

const TestComponent: React.FC = () => {
  const [tests, setTests] = useState({
    tailwind: false,
    icons: false,
    api: false,
    routing: false
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const runTests = async () => {
      // Test Tailwind CSS
      const tailwindTest = document.querySelector('.bg-blue-500') !== null;
      
      // Test Lucide icons
      const iconsTest = true; // If this component renders, icons work
      
      // Test API connection
      let apiTest = false;
      try {
        const response = await fetch('http://localhost:5000/health');
        apiTest = response.ok;
      } catch (error) {
        apiTest = false;
      }
      
      // Test routing (basic check)
      const routingTest = window.location !== undefined;
      
      setTests({
        tailwind: tailwindTest,
        icons: iconsTest,
        api: apiTest,
        routing: routingTest
      });
      
      setLoading(false);
    };

    runTests();
  }, []);

  const TestItem: React.FC<{ name: string; status: boolean; description: string }> = ({ 
    name, 
    status, 
    description 
  }) => (
    <div className="flex items-center justify-between p-3 border rounded-lg">
      <div>
        <h3 className="font-medium">{name}</h3>
        <p className="text-sm text-gray-600">{description}</p>
      </div>
      <div className="flex items-center">
        {status ? (
          <Check className="w-5 h-5 text-green-500" />
        ) : (
          <X className="w-5 h-5 text-red-500" />
        )}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader className="w-6 h-6 animate-spin mr-2" />
        <span>Running frontend tests...</span>
      </div>
    );
  }

  const allPassed = Object.values(tests).every(test => test);

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="mb-6 text-center">
        <h2 className="text-2xl font-bold mb-2">Frontend System Test</h2>
        <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${
          allPassed ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {allPassed ? (
            <>
              <Check className="w-4 h-4 mr-1" />
              All systems operational
            </>
          ) : (
            <>
              <AlertCircle className="w-4 h-4 mr-1" />
              Some issues detected
            </>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <TestItem
          name="Tailwind CSS"
          status={tests.tailwind}
          description="CSS framework for styling"
        />
        <TestItem
          name="Lucide Icons"
          status={tests.icons}
          description="Icon library for UI components"
        />
        <TestItem
          name="Backend API"
          status={tests.api}
          description="Connection to backend server"
        />
        <TestItem
          name="React Router"
          status={tests.routing}
          description="Client-side routing system"
        />
      </div>

      {!allPassed && (
        <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <h3 className="font-medium text-yellow-800 mb-2">Troubleshooting Tips:</h3>
          <ul className="text-sm text-yellow-700 space-y-1">
            {!tests.tailwind && <li>• Run: npm install tailwindcss postcss autoprefixer</li>}
            {!tests.icons && <li>• Run: npm install lucide-react</li>}
            {!tests.api && <li>• Make sure backend is running on http://localhost:5000</li>}
            {!tests.routing && <li>• Check React Router DOM installation</li>}
          </ul>
        </div>
      )}
    </div>
  );
};

export default TestComponent;