// For implementation in AccountReports.jsx
// Add this to the top with other imports
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { formatCurrency } from '../lib/utils'

// Helper function to standardize ID comparisons
const isSameId = (id1, id2) => String(id1) === String(id2)

// Simple function to generate mock data when no cash transactions exist
const generateMockCashFlow = (journalEntries, accounts, dateRange) => {
  let mockOperatingInflows = 0
  let mockOperatingOutflows = 0
  let mockCashMovements = []
  
  journalEntries.forEach(entry => {
    if (new Date(entry.entry_date) < new Date(dateRange.startDate) ||
        new Date(entry.entry_date) > new Date(dateRange.endDate)) {
      return
    }
    
    entry.journal_entry_lines?.forEach(line => {
      const acct = accounts.find(a => isSameId(a.id, line.account_id))
      if (acct) {
        if (acct.account_type === 'Revenue') {
          const amount = parseFloat(line.credit_amount) || 0
          if (amount > 0) {
            mockOperatingInflows += amount
            mockCashMovements.push({
              entryId: entry.id,
              reference: entry.reference_number || '',
              date: entry.entry_date,
              description: `${acct.name} (Simulated Cash Receipt)`,
              amount: amount,
              category: 'operating',
              isInflow: true
            })
          }
        } else if (acct.account_type === 'Expense' || acct.account_type === 'COGS') {
          const amount = parseFloat(line.debit_amount) || 0
          if (amount > 0) {
            mockOperatingOutflows += amount
            mockCashMovements.push({
              entryId: entry.id,
              reference: entry.reference_number || '',
              date: entry.entry_date,
              description: `${acct.name} (Simulated Cash Payment)`,
              amount: -amount,
              category: 'operating',
              isInflow: false
            })
          }
        }
      }
    })
  })
  
  const mockOperatingActivities = mockOperatingInflows - mockOperatingOutflows
  
  return {
    type: 'cash-flow',
    openingBalance: 0,
    operatingInflows: mockOperatingInflows,
    operatingOutflows: mockOperatingOutflows,
    operatingActivities: mockOperatingActivities,
    investingInflows: 0,
    investingOutflows: 0,
    investingActivities: 0,
    financingInflows: 0,
    financingOutflows: 0,
    financingActivities: 0,
    closingBalance: mockOperatingActivities,
    cashMovements: mockCashMovements,
    isMockData: true
  }
}
