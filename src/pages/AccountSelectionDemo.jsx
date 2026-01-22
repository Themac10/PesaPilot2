import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { AccountSelection, AccountSelectionPreview } from '../components/AccountSelection';
import { DEFAULT_CHART_OF_ACCOUNTS } from '../lib/defaultChartOfAccounts';
import { Button } from '../components/ui/Button';
import { useNavigate } from 'react-router-dom';

export function AccountSelectionDemo() {
  const navigate = useNavigate();
  const [selectedAccountIds, setSelectedAccountIds] = useState([]);
  const [showSelection, setShowSelection] = useState(true);
  
  // Handle account selection change
  const handleAccountSelectionChange = (selectedIds) => {
    setSelectedAccountIds(selectedIds);
  };
  
  // Toggle between selection and preview views
  const toggleView = () => {
    setShowSelection(!showSelection);
  };
  
  // Generate a journal entry based on selected accounts
  const generateJournalEntry = () => {
    // This is a placeholder for actual journal entry generation logic
    const selectedAccounts = DEFAULT_CHART_OF_ACCOUNTS.filter(acc => 
      selectedAccountIds.includes(acc.code)
    );
    
    const journalEntry = {
      entry_date: new Date().toISOString().split('T')[0],
      description: "Generated from account selection",
      reference_number: "AUTO-" + Math.floor(Math.random() * 10000),
      lines: selectedAccounts.map((account, index) => {
        // Simple rule: first half are debits, second half are credits
        const isDebit = index < selectedAccounts.length / 2;
        // Simple amount calculation for demo purposes
        const amount = 1000 + (index * 100);
        
        return {
          account_id: account.code,
          account_name: account.name,
          debit_amount: isDebit ? amount : 0,
          credit_amount: isDebit ? 0 : amount,
        };
      })
    };
    
    // For demo purposes, just log it
    console.log("Generated Journal Entry:", journalEntry);
    alert("Journal entry generated! Check the console for details.");
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <button 
          onClick={() => navigate(-1)} 
          className="flex items-center text-sm text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back
        </button>
      </div>
      
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Account Selection Component Demo</h1>
        <p className="text-slate-600">
          This demonstrates the new Chart of Accounts (COA) selection component that will replace CAPEX/OPEX 
          in the Business Roadmap.
        </p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">
              {showSelection ? "Select Accounts" : "Selected Accounts Preview"}
            </h2>
            
            {showSelection ? (
              <AccountSelection
                accounts={DEFAULT_CHART_OF_ACCOUNTS}
                selectedAccountIds={selectedAccountIds}
                onChange={handleAccountSelectionChange}
                showHeader={false}
              />
            ) : (
              <AccountSelectionPreview
                accounts={DEFAULT_CHART_OF_ACCOUNTS}
                selectedAccountIds={selectedAccountIds}
                onEdit={() => setShowSelection(true)}
              />
            )}
            
            <div className="mt-4 flex justify-end">
              <Button 
                onClick={toggleView}
                variant="outline"
                className="mr-2"
              >
                {showSelection ? "Show Preview" : "Back to Selection"}
              </Button>
              
              <Button
                onClick={generateJournalEntry}
                disabled={selectedAccountIds.length === 0}
              >
                Generate Journal Entry
              </Button>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Component Usage</h2>
            <pre className="bg-slate-100 p-3 rounded text-xs overflow-x-auto">
{`import { AccountSelection, AccountSelectionPreview } from '../components/AccountSelection';

// Basic usage
<AccountSelection
  selectedAccountIds={selectedAccountIds}
  onChange={setSelectedAccountIds}
/>

// With custom accounts list
<AccountSelection
  accounts={customAccountsList}
  selectedAccountIds={selectedAccountIds}
  onChange={setSelectedAccountIds}
/>

// Preview component
<AccountSelectionPreview
  selectedAccountIds={selectedAccountIds}
  onEdit={handleEditAccounts}
/>`}
            </pre>
          </div>
        </div>
        
        <div className="space-y-4">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Implementation Notes</h2>
            
            <div className="space-y-4">
              <div>
                <h3 className="text-md font-medium text-slate-800 mb-2">Replacing CAPEX/OPEX</h3>
                <p className="text-sm text-slate-600">
                  This component will replace the current CAPEX/OPEX selection in the Business Roadmap.
                  Instead of selecting a generic expense type, users can now select specific accounts from
                  their Chart of Accounts.
                </p>
              </div>
              
              <div>
                <h3 className="text-md font-medium text-slate-800 mb-2">Journal Entry Integration</h3>
                <p className="text-sm text-slate-600">
                  When a step is completed in the Roadmap, the selected accounts can be used to generate 
                  appropriate journal entries. This provides more accurate accounting compared to the
                  previous generic approach.
                </p>
              </div>
              
              <div>
                <h3 className="text-md font-medium text-slate-800 mb-2">Database Updates</h3>
                <p className="text-sm text-slate-600">
                  The database schema will need to be updated to store arrays of account IDs instead of 
                  a single 'expense_type' field in the business_roadmap_progress table.
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Selected Accounts Data</h2>
            {selectedAccountIds.length > 0 ? (
              <div>
                <p className="text-sm text-slate-600 mb-2">
                  {selectedAccountIds.length} account(s) selected:
                </p>
                <pre className="bg-slate-100 p-3 rounded text-xs overflow-x-auto">
                  {JSON.stringify(selectedAccountIds, null, 2)}
                </pre>
              </div>
            ) : (
              <p className="text-sm text-slate-600">
                No accounts selected. Use the selector on the left to choose accounts.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
