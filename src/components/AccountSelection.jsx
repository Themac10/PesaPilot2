import { useState, useEffect } from 'react';
import { X, Search, ChevronDown, ChevronUp, Check } from 'lucide-react';
import { DEFAULT_CHART_OF_ACCOUNTS, ACCOUNT_TYPE_GROUPS } from '../lib/defaultChartOfAccounts';

/**
 * Account Selection Component
 * 
 * A component that allows users to select accounts from the Chart of Accounts
 * to associate with business activities or transactions.
 * 
 * @param {Object} props
 * @param {Array} props.accounts - List of accounts (if not provided, uses DEFAULT_CHART_OF_ACCOUNTS)
 * @param {Array} props.selectedAccountIds - Array of selected account IDs
 * @param {Function} props.onChange - Callback when selection changes, receives array of account IDs
 * @param {boolean} props.showHeader - Whether to show the component header
 * @param {string} props.title - Custom title for the component
 */
export function AccountSelection({
  accounts = DEFAULT_CHART_OF_ACCOUNTS,
  selectedAccountIds = [],
  onChange,
  showHeader = true,
  title = "Select Accounts"
}) {
  const [selectedIds, setSelectedIds] = useState(selectedAccountIds);
  const [expandedGroups, setExpandedGroups] = useState({});
  const [searchQuery, setSearchQuery] = useState('');

  // Initialize expanded state for all groups
  useEffect(() => {
    const initialExpanded = {};
    ACCOUNT_TYPE_GROUPS.forEach(group => {
      initialExpanded[group.type] = false;
    });
    setExpandedGroups(initialExpanded);
  }, []);

  // Update parent component when selection changes
  useEffect(() => {
    if (onChange) {
      onChange(selectedIds);
    }
  }, [selectedIds, onChange]);

  // Handle checkbox toggle
  const toggleAccount = (accountCode) => {
    setSelectedIds(prev => {
      if (prev.includes(accountCode)) {
        return prev.filter(id => id !== accountCode);
      } else {
        return [...prev, accountCode];
      }
    });
  };

  // Toggle expansion of an account group
  const toggleGroupExpansion = (groupType) => {
    setExpandedGroups(prev => ({
      ...prev,
      [groupType]: !prev[groupType]
    }));
  };

  // Filter accounts by search query
  const filteredAccounts = searchQuery.trim() === '' 
    ? accounts 
    : accounts.filter(account => 
        account.code.includes(searchQuery) || 
        account.name.toLowerCase().includes(searchQuery.toLowerCase())
      );

  // Group accounts by type
  const accountsByType = {};
  ACCOUNT_TYPE_GROUPS.forEach(group => {
    accountsByType[group.type] = filteredAccounts.filter(
      account => account.account_type === group.type
    );
  });

  // Get color for account type
  const getGroupColor = (type) => {
    const group = ACCOUNT_TYPE_GROUPS.find(g => g.type === type);
    return group ? group.color : 'slate';
  };

  // Count selected accounts by type
  const getSelectedCountByType = (type) => {
    const accountsOfType = accountsByType[type] || [];
    return accountsOfType.filter(account => selectedIds.includes(account.code)).length;
  };

  return (
    <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
      {showHeader && (
        <div className="p-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-sm font-medium text-slate-900">{title}</h3>
          <p className="text-xs text-slate-500 mt-1">
            Select accounts from your Chart of Accounts to record
          </p>
        </div>
      )}

      <div className="p-3">
        {/* Search Box */}
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search accounts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Selected count */}
        <div className="mb-3 text-xs text-slate-500">
          {selectedIds.length} account{selectedIds.length !== 1 ? 's' : ''} selected
        </div>

        {/* Account Groups */}
        <div className="max-h-60 overflow-y-auto pr-1">
          {ACCOUNT_TYPE_GROUPS.map((group) => {
            const accountsInGroup = accountsByType[group.type] || [];
            if (accountsInGroup.length === 0) return null;
            
            const isExpanded = expandedGroups[group.type];
            const selectedCount = getSelectedCountByType(group.type);
            const colorClass = `text-${group.color}-700 bg-${group.color}-50 border-${group.color}-100`;
            
            return (
              <div key={group.type} className="mb-2">
                {/* Group Header */}
                <div 
                  className={`flex items-center justify-between p-2 rounded border cursor-pointer ${
                    selectedCount > 0 
                      ? `${colorClass}` 
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                  onClick={() => toggleGroupExpansion(group.type)}
                >
                  <div className="flex items-center">
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4 mr-1" />
                    ) : (
                      <ChevronDown className="h-4 w-4 mr-1" />
                    )}
                    <span className="font-medium text-sm">
                      {group.type} ({accountsInGroup.length})
                    </span>
                  </div>
                  {selectedCount > 0 && (
                    <span className="text-xs font-medium py-0.5 px-2 rounded-full bg-white bg-opacity-50">
                      {selectedCount} selected
                    </span>
                  )}
                </div>
                
                {/* Account List */}
                {isExpanded && (
                  <div className="ml-2 mt-1 space-y-1">
                    {accountsInGroup.map((account) => (
                      <label 
                        key={account.code} 
                        className="flex items-center p-1.5 text-sm hover:bg-slate-50 rounded cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(account.code)}
                          onChange={() => toggleAccount(account.code)}
                          className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 mr-2"
                        />
                        <div className="flex-1">
                          <div className="flex items-center">
                            <span className="font-medium text-slate-700">{account.code}</span>
                            <span className="mx-1.5 text-slate-400">-</span>
                            <span className="text-slate-600">{account.name}</span>
                          </div>
                          <div className="text-xs text-slate-500">{account.subcategory}</div>
                        </div>
                        {selectedIds.includes(account.code) && (
                          <Check className="h-4 w-4 text-blue-600 ml-1" />
                        )}
                      </label>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/**
 * Account Selection Preview
 * 
 * Displays a preview of selected accounts
 * 
 * @param {Object} props
 * @param {Array} props.accounts - List of all accounts
 * @param {Array} props.selectedAccountIds - Array of selected account IDs
 * @param {Function} props.onEdit - Callback when edit button is clicked
 */
export function AccountSelectionPreview({ 
  accounts = DEFAULT_CHART_OF_ACCOUNTS,
  selectedAccountIds = [],
  onEdit
}) {
  // Filter accounts to only those selected
  const selectedAccounts = accounts.filter(acc => 
    selectedAccountIds.includes(acc.code)
  );

  // Group selected accounts by type
  const accountsByType = {};
  selectedAccounts.forEach(account => {
    if (!accountsByType[account.account_type]) {
      accountsByType[account.account_type] = [];
    }
    accountsByType[account.account_type].push(account);
  });

  // No accounts selected
  if (selectedAccounts.length === 0) {
    return (
      <div 
        className="border border-dashed border-slate-300 rounded-lg p-4 text-center cursor-pointer hover:bg-slate-50"
        onClick={onEdit}
      >
        <p className="text-sm text-slate-600">No accounts selected</p>
        <p className="text-xs text-blue-600 mt-1">Click to select accounts</p>
      </div>
    );
  }

  return (
    <div className="border border-slate-200 rounded-lg overflow-hidden">
      <div className="flex items-center justify-between p-3 bg-slate-50 border-b border-slate-200">
        <h3 className="text-sm font-medium text-slate-900">Selected Accounts</h3>
        <button
          onClick={onEdit}
          className="text-xs text-blue-600 hover:text-blue-800"
        >
          Edit
        </button>
      </div>
      
      <div className="p-3 max-h-60 overflow-y-auto">
        {Object.entries(accountsByType).map(([type, accounts]) => (
          <div key={type} className="mb-3 last:mb-0">
            <h4 className="text-xs font-medium text-slate-700 mb-1">{type}</h4>
            <div className="space-y-1">
              {accounts.map(account => (
                <div key={account.code} className="flex items-center text-sm">
                  <span className="text-slate-500 w-12">{account.code}</span>
                  <span className="text-slate-700">{account.name}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
