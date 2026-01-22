# Account Selection Integration Guide

This document outlines the steps to integrate the new Chart of Accounts (COA) selection component into the Business Roadmap, replacing the existing CAPEX/OPEX approach.

## Overview

The new `AccountSelection` component allows users to select specific accounts from the Chart of Accounts instead of using generic CAPEX/OPEX categories. This provides more accurate accounting and enables proper journal entry generation.

## Integration Steps

### 1. Update Database Schema

First, update the database schema to store arrays of account IDs instead of a single `expense_type` field:

```sql
-- Run this SQL to update the schema
ALTER TABLE business_roadmap_progress 
ADD COLUMN selected_accounts TEXT[],
ADD COLUMN journal_entry_id UUID; -- Optional, if you want to link to generated journal entries
```

### 2. Replace CAPEX/OPEX UI in Step Modal

In `MyBusiness.jsx`, replace the expense type selector:

```jsx
// FROM THIS:
<div>
  <label className="block text-sm font-semibold text-slate-700 mb-2">
    Expense Type
  </label>
  <div className="flex space-x-2">
    <button
      type="button"
      onClick={() => setStepExpenseType('CAPEX')}
      className={`flex-1 px-4 py-2 rounded-lg font-medium transition-all ${
        stepExpenseType === 'CAPEX'
          ? 'bg-blue-600 text-white'
          : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
      }`}
    >
      CAPEX
    </button>
    <button
      type="button"
      onClick={() => setStepExpenseType('OPEX')}
      className={`flex-1 px-4 py-2 rounded-lg font-medium transition-all ${
        stepExpenseType === 'OPEX'
          ? 'bg-orange-500 text-white'
          : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
      }`}
    >
      OPEX
    </button>
  </div>
  <p className="text-xs text-slate-500 mt-2">
    {stepExpenseType === 'CAPEX' 
      ? 'Capital Expenditure: One-time investments (equipment, setup, etc.)'
      : 'Operating Expense: Recurring costs (rent, utilities, supplies, etc.)'}
  </p>
</div>

// TO THIS:
<div>
  <label className="block text-sm font-semibold text-slate-700 mb-2">
    Select Accounts
  </label>
  <AccountSelection
    selectedAccountIds={selectedAccounts}
    onChange={setSelectedAccounts}
  />
  <p className="text-xs text-slate-500 mt-2">
    Select the accounts that will be affected by this step in your business roadmap.
  </p>
</div>
```

### 3. Update State Management

Replace the expense type state with selected accounts state:

```jsx
// FROM THIS:
const [stepExpenseType, setStepExpenseType] = useState('CAPEX')

// TO THIS:
const [selectedAccounts, setSelectedAccounts] = useState([])

// When loading step data:
useEffect(() => {
  if (stepToComplete?.progress?.selected_accounts) {
    setSelectedAccounts(stepToComplete.progress.selected_accounts)
  } else {
    setSelectedAccounts([]) // Reset on new step
  }
}, [stepToComplete])
```

### 4. Update Step Completion Logic

When saving step progress, store the selected accounts:

```jsx
const handleCompleteStep = async () => {
  // ...existing code
  
  // FROM THIS:
  const progressData = {
    // ...other fields
    expense_type: stepExpenseType,
    actual_cost: parseFloat(stepActualCost) || null,
  }
  
  // TO THIS:
  const progressData = {
    // ...other fields
    selected_accounts: selectedAccounts,
    actual_cost: parseFloat(stepActualCost) || null,
    // expense_type field no longer needed
  }
  
  // ...rest of function
}
```

### 5. Update Step Display

In the roadmap display, update how completed steps show the accounting information:

```jsx
// FROM THIS:
<span className={`px-2 py-0.5 rounded text-xs font-medium ${
  step.expenseType === 'CAPEX' 
    ? 'bg-blue-100 text-blue-700' 
    : 'bg-orange-100 text-orange-700'
}`}>
  {step.expenseType}
</span>

// TO THIS:
{step.progress?.selected_accounts?.length > 0 ? (
  <div className="mt-1">
    <span className="text-xs text-slate-600">
      {step.progress.selected_accounts.length} account(s) affected
    </span>
    <button 
      onClick={(e) => {
        e.stopPropagation();
        showAccountDetails(step.progress.selected_accounts);
      }}
      className="ml-1 text-xs text-blue-600 hover:underline"
    >
      View
    </button>
  </div>
) : (
  <span className="text-xs text-slate-500">No accounts selected</span>
)}
```

### 6. Add Account Details Modal

Create a function to display selected account details:

```jsx
const [accountDetailsData, setAccountDetailsData] = useState([])
const [showAccountDetailsModal, setShowAccountDetailsModal] = useState(false)

const showAccountDetails = (accountIds) => {
  // Get account details from your accounts list
  const accountDetails = accountIds.map(id => {
    const account = accounts.find(acc => acc.code === id) || { code: id, name: 'Unknown Account' }
    return account
  })
  
  setAccountDetailsData(accountDetails)
  setShowAccountDetailsModal(true)
}
```

### 7. Add Journal Entry Generation (Optional)

If you want to automatically generate journal entries when steps are completed:

```jsx
const generateJournalEntry = async (stepData, selectedAccounts, amount) => {
  // Example implementation - adjust to your needs
  
  if (!selectedAccounts.length || !amount) return null
  
  const journalEntry = {
    entry_date: new Date().toISOString().split('T')[0],
    description: `Completed business roadmap step: ${stepData.title}`,
    reference_number: `STEP-${stepData.id}`,
    user_business_id: currentBusinessId,
    is_posted: true,
    journal_entry_lines: []
  }
  
  // Simple rule: first account is debited, rest are credited proportionally
  const mainAccount = selectedAccounts[0]
  const remainingAccounts = selectedAccounts.slice(1)
  
  // Add main account as debit
  journalEntry.journal_entry_lines.push({
    account_id: mainAccount,
    debit_amount: amount,
    credit_amount: 0
  })
  
  // If there are other accounts, distribute the credits
  if (remainingAccounts.length > 0) {
    const creditAmountPerAccount = amount / remainingAccounts.length
    
    remainingAccounts.forEach(accountId => {
      journalEntry.journal_entry_lines.push({
        account_id: accountId,
        debit_amount: 0,
        credit_amount: creditAmountPerAccount
      })
    })
  } else {
    // If only one account selected, use a default offset account
    // (e.g., cash or accounts payable)
    journalEntry.journal_entry_lines.push({
      account_id: '1000', // Cash or appropriate default account
      debit_amount: 0,
      credit_amount: amount
    })
  }
  
  // Save the journal entry
  const { data, error } = await supabase
    .from('journal_entries')
    .insert(journalEntry)
    .select()
  
  if (error) {
    console.error('Error creating journal entry:', error)
    return null
  }
  
  return data[0].id
}
```

## Testing Your Integration

1. Navigate to `/account-selection-demo` to see the component in action
2. Test the account selection UI in the Business Roadmap step modal
3. Complete steps and verify that selected accounts are saved correctly
4. If implementing journal entries, check that they are created correctly

## Considerations

- **Data Migration**: For existing steps with CAPEX/OPEX designations, you may want to create a migration script to set appropriate default accounts
- **UI Feedback**: Add tooltips or help text to guide users on which accounts to select
- **Account Filtering**: Consider filtering the available accounts based on step type
- **Validation**: Add validation to ensure at least one account is selected before completing a step
