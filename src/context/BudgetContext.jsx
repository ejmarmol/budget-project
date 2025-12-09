import { createContext, useContext, useMemo, useReducer } from 'react'

const BudgetContext = createContext()

const initialState = {
  transactions: [
    { id: 't-1', name: 'Paycheck', amount: 1500, createdAt: Date.now() - 1000 },
    { id: 't-2', name: 'Groceries', amount: -120.55, createdAt: Date.now() - 900 },
    { id: 't-3', name: 'Coffee', amount: -4.75, createdAt: Date.now() - 800 },
  ],
}

function budgetReducer(state, action) {
  switch (action.type) {
    case 'ADD':
      return {
        ...state,
        transactions: [action.payload, ...state.transactions],
      }
    case 'UPDATE':
      return {
        ...state,
        transactions: state.transactions.map((tx) =>
          tx.id === action.payload.id ? { ...tx, ...action.payload.updates } : tx,
        ),
      }
    case 'DELETE':
      return {
        ...state,
        transactions: state.transactions.filter((tx) => tx.id !== action.payload.id),
      }
    default:
      return state
  }
}

function createId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return `tx-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

export function BudgetProvider({ children }) {
  const [state, dispatch] = useReducer(budgetReducer, initialState)

  const { income, expenses, balance } = useMemo(() => {
    const totals = state.transactions.reduce(
      (acc, tx) => {
        if (tx.amount >= 0) acc.income += tx.amount
        else acc.expenses += tx.amount
        return acc
      },
      { income: 0, expenses: 0 },
    )
    return {
      income: totals.income,
      expenses: totals.expenses,
      balance: totals.income + totals.expenses,
    }
  }, [state.transactions])

  const addTransaction = ({ name, amount }) => {
    dispatch({
      type: 'ADD',
      payload: {
        id: createId(),
        name: name.trim(),
        amount,
        createdAt: Date.now(),
      },
    })
  }

  const updateTransaction = (id, updates) => {
    dispatch({ type: 'UPDATE', payload: { id, updates } })
  }

  const deleteTransaction = (id) => {
    dispatch({ type: 'DELETE', payload: { id } })
  }

  const value = {
    transactions: state.transactions,
    income,
    expenses,
    balance,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  }

  return <BudgetContext.Provider value={value}>{children}</BudgetContext.Provider>
}

export function useBudget() {
  const ctx = useContext(BudgetContext)
  if (!ctx) throw new Error('useBudget must be used inside BudgetProvider')
  return ctx
}
