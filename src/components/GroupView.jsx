import { useState, useEffect } from 'react'
import { db, ref, push, set, onValue } from '../firebase'
import ExpenseForm from './ExpenseForm'
import BalanceView from './BalanceView'
import ExpenseAnalytics from './ExpenseAnalytics'
import GroupShare from './GroupShare'
import SmartSuggestions from './SmartSuggestions'

function GroupView({ group, groupId }) {
    const [expenses, setExpenses] = useState({})
    const [showExpenseForm, setShowExpenseForm] = useState(false)
    const [activeTab, setActiveTab] = useState('expenses')
    const [prefilledExpense, setPrefilledExpense] = useState(null)

    useEffect(() => {
        if (!groupId) return

        const expensesRef = ref(db, `groups/${groupId}/expenses`)
        const unsubscribe = onValue(expensesRef, (snapshot) => {
            const data = snapshot.val()
            setExpenses(data || {})
        })

        return () => unsubscribe()
    }, [groupId])

    const calculateBalances = () => {
        const balances = {}
        group.members?.forEach(member => {
            balances[member] = 0
        })

        Object.values(expenses).forEach(expense => {
            const { amount, paidBy, participants } = expense
            const sharePerPerson = amount / participants.length

            // Add to paid by person
            balances[paidBy] += amount

            // Subtract from all participants
            participants.forEach(participant => {
                balances[participant] -= sharePerPerson
            })
        })

        return balances
    }

    const handleQuickAdd = (suggestionData) => {
        setPrefilledExpense(suggestionData)
        setShowExpenseForm(true)
    }

    const expensesArray = Object.entries(expenses || {})
    const balances = calculateBalances()

    if (!group) return <div>Loading...</div>

    return (
        <div className="group-view">
            <div className="group-header">
                <div className="group-title">
                    <h2>{group.name}</h2>
                    <p>{group.members?.length || 0} members</p>
                </div>
                <GroupShare groupId={groupId} groupName={group.name} />
            </div>

            <div className="tabs">
                <button
                    className={`tab ${activeTab === 'expenses' ? 'active' : ''}`}
                    onClick={() => setActiveTab('expenses')}
                >
                    Expenses
                </button>
                <button
                    className={`tab ${activeTab === 'balances' ? 'active' : ''}`}
                    onClick={() => setActiveTab('balances')}
                >
                    Balances
                </button>
                <button
                    className={`tab ${activeTab === 'analytics' ? 'active' : ''}`}
                    onClick={() => setActiveTab('analytics')}
                >
                    Analytics
                </button>
            </div>

            {activeTab === 'expenses' && (
                <div className="expenses-section">
                    <div className="section-header">
                        <h3>Expenses</h3>
                        <div className="expense-actions">
                            <SmartSuggestions
                                expenses={expenses}
                                onAddExpense={handleQuickAdd}
                                members={group.members}
                            />
                            <button
                                className="create-btn"
                                onClick={() => {
                                    setPrefilledExpense(null)
                                    setShowExpenseForm(true)
                                }}
                            >
                                + Add Expense
                            </button>
                        </div>
                    </div>

                    {showExpenseForm && (
                        <ExpenseForm
                            group={group}
                            groupId={groupId}
                            prefilledData={prefilledExpense}
                            onClose={() => {
                                setShowExpenseForm(false)
                                setPrefilledExpense(null)
                            }}
                        />
                    )}

                    <div className="expenses-list">
                        {expensesArray.length === 0 ? (
                            <div className="empty-state">
                                <p>No expenses yet. Add your first expense!</p>
                            </div>
                        ) : (
                            expensesArray
                                .sort(([, a], [, b]) => b.createdAt - a.createdAt)
                                .map(([expenseId, expense]) => (
                                    <div key={expenseId} className="expense-card">
                                        <div className="expense-header">
                                            <h4>{expense.title}</h4>
                                            <span className="amount">Rs. {expense.amount}</span>
                                        </div>
                                        <p>Paid by <strong>{expense.paidBy}</strong></p>
                                        <div className="participants">
                                            Split between: {expense.participants.join(', ')}
                                        </div>
                                        <div className="expense-date">
                                            {new Date(expense.createdAt).toLocaleDateString()}
                                        </div>
                                    </div>
                                ))
                        )}
                    </div>
                </div>
            )}

            {activeTab === 'balances' && (
                <BalanceView
                    balances={balances}
                    groupId={groupId}
                    members={group.members}
                />
            )}

            {activeTab === 'analytics' && (
                <ExpenseAnalytics
                    expenses={expenses}
                    members={group.members}
                />
            )}
        </div>
    )
}

export default GroupView
