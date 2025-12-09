import { useEffect, useMemo, useState } from 'react'
import './App.css'
import { useBudget } from './context/BudgetContext.jsx'

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
})

function SummaryCards() {
  const { balance, income, expenses } = useBudget()
  const cards = [
    { label: 'Balance', value: balance, tone: 'balance' },
    { label: 'Income', value: income, tone: 'income' },
    { label: 'Expenses', value: expenses, tone: 'expense' },
  ]

  return (
    <section className="summary-grid">
      {cards.map((card) => (
        <article key={card.label} className={`summary-card ${card.tone}`}>
          <p className="label">{card.label}</p>
          <p className="value">{currency.format(card.tone === 'expense' ? Math.abs(card.value) : card.value)}</p>
        </article>
      ))}
    </section>
  )
}

function TransactionForm({ editingId, onFinish }) {
  const { transactions, addTransaction, updateTransaction } = useBudget()
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!editingId) {
      setName('')
      setAmount('')
      setError('')
      return
    }
    const tx = transactions.find((item) => item.id === editingId)
    if (tx) {
      setName(tx.name)
      setAmount(tx.amount.toString())
      setError('')
    }
  }, [editingId, transactions])

  const handleSubmit = (event) => {
    event.preventDefault()
    const parsedAmount = Number(amount)
    if (!name.trim()) {
      setError('Please enter a name.')
      return
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount === 0) {
      setError('Enter a non-zero number for amount. Use negatives for expenses.')
      return
    }

    if (editingId) {
      updateTransaction(editingId, { name: name.trim(), amount: parsedAmount })
    } else {
      addTransaction({ name: name.trim(), amount: parsedAmount })
    }

    setName('')
    setAmount('')
    setError('')
    onFinish()
  }

  return (
    <form className="panel" onSubmit={handleSubmit}>
      <div className="panel-header">
        <h2>{editingId ? 'Edit transaction' : 'Add transaction'}</h2>
        {editingId && (
          <button type="button" className="text-button" onClick={() => onFinish()}>
            Cancel
          </button>
        )}
      </div>
      <label className="field">
        <span>Name</span>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Rent, Salary"
        />
      </label>
      <label className="field">
        <span>Amount</span>
        <input
          type="number"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Positive = income, negative = expense"
        />
      </label>
      {error ? <p className="error">{error}</p> : null}
      <button type="submit" className="primary">
        {editingId ? 'Save changes' : 'Add transaction'}
      </button>
    </form>
  )
}

function TransactionList({ onEdit }) {
  const { transactions, deleteTransaction } = useBudget()
  const sorted = useMemo(
    () => [...transactions].sort((a, b) => b.createdAt - a.createdAt),
    [transactions],
  )

  if (!sorted.length) {
    return (
      <div className="panel">
        <div className="panel-header">
          <h2>Transactions</h2>
        </div>
        <p className="muted">No transactions yet. Add your first one to get started.</p>
      </div>
    )
  }

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Transactions</h2>
      </div>
      <ul className="transaction-list">
        {sorted.map((tx) => (
          <li key={tx.id} className="transaction-row">
            <div>
              <p className="name">{tx.name}</p>
              <p className="date">{new Date(tx.createdAt).toLocaleString()}</p>
            </div>
            <div className="row-actions">
              <span className={`amount ${tx.amount < 0 ? 'negative' : 'positive'}`}>
                {currency.format(tx.amount)}
              </span>
              <div className="action-buttons">
                <button type="button" className="text-button" onClick={() => onEdit(tx.id)}>
                  Edit
                </button>
                <button
                  type="button"
                  className="text-button danger"
                  onClick={() => deleteTransaction(tx.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

function App() {
  const [editingId, setEditingId] = useState(null)

  const resetEditing = () => setEditingId(null)

  return (
    <div className="app-shell">
      <SummaryCards />

      <div className="content-grid">
        <TransactionForm editingId={editingId} onFinish={resetEditing} />
        <TransactionList onEdit={setEditingId} />
      </div>
    </div>
  )
}

export default App
