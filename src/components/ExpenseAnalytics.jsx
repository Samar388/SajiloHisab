import { useState, useEffect } from 'react'

function ExpenseAnalytics({ expenses, members }) {
    const [timeFilter, setTimeFilter] = useState('all')

    const getFilteredExpenses = () => {
        const now = Date.now()
        const week = 7 * 24 * 60 * 60 * 1000
        const month = 30 * 24 * 60 * 60 * 1000

        return Object.values(expenses).filter(expense => {
            if (timeFilter === 'week') return now - expense.createdAt <= week
            if (timeFilter === 'month') return now - expense.createdAt <= month
            return true
        })
    }

    const calculateStats = () => {
        const filtered = getFilteredExpenses()

        const totalExpenses = filtered.reduce((sum, exp) => sum + exp.amount, 0)
        const avgExpense = filtered.length > 0 ? totalExpenses / filtered.length : 0

        // Who spends most
        const spendingByPerson = {}
        filtered.forEach(expense => {
            spendingByPerson[expense.paidBy] = (spendingByPerson[expense.paidBy] || 0) + expense.amount
        })

        const topSpender = Object.entries(spendingByPerson)
            .sort(([, a], [, b]) => b - a)[0]

        // Most expensive expense
        const mostExpensive = filtered.reduce((max, exp) =>
            exp.amount > (max?.amount || 0) ? exp : max, null)

        // Expense categories (based on title keywords)
        const categories = {}
        filtered.forEach(expense => {
            const title = expense.title.toLowerCase()
            let category = 'other'

            if (title.includes('food') || title.includes('dinner') || title.includes('lunch') || title.includes('restaurant')) {
                category = 'food'
            } else if (title.includes('transport') || title.includes('taxi') || title.includes('bus') || title.includes('fuel')) {
                category = 'transport'
            } else if (title.includes('hotel') || title.includes('accommodation') || title.includes('stay')) {
                category = 'accommodation'
            } else if (title.includes('entertainment') || title.includes('movie') || title.includes('game')) {
                category = 'entertainment'
            }

            categories[category] = (categories[category] || 0) + expense.amount
        })

        return {
            totalExpenses,
            avgExpense,
            topSpender,
            mostExpensive,
            categories,
            expenseCount: filtered.length
        }
    }

    const stats = calculateStats()

    return (
        <div className="expense-analytics">
            <div className="analytics-header">
                <h3>📊 Expense Analytics</h3>
                <div className="time-filters">
                    <button
                        className={`filter-btn ${timeFilter === 'all' ? 'active' : ''}`}
                        onClick={() => setTimeFilter('all')}
                    >
                        All Time
                    </button>
                    <button
                        className={`filter-btn ${timeFilter === 'month' ? 'active' : ''}`}
                        onClick={() => setTimeFilter('month')}
                    >
                        This Month
                    </button>
                    <button
                        className={`filter-btn ${timeFilter === 'week' ? 'active' : ''}`}
                        onClick={() => setTimeFilter('week')}
                    >
                        This Week
                    </button>
                </div>
            </div>

            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon">💰</div>
                    <div className="stat-info">
                        <h4>Total Spent</h4>
                        <p>Rs. {stats.totalExpenses.toFixed(2)}</p>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">📊</div>
                    <div className="stat-info">
                        <h4>Average Expense</h4>
                        <p>Rs. {stats.avgExpense.toFixed(2)}</p>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">📝</div>
                    <div className="stat-info">
                        <h4>Total Expenses</h4>
                        <p>{stats.expenseCount}</p>
                    </div>
                </div>

                {stats.topSpender && (
                    <div className="stat-card">
                        <div className="stat-icon">👑</div>
                        <div className="stat-info">
                            <h4>Top Spender</h4>
                            <p>{stats.topSpender[0]}</p>
                            <small>Rs. {stats.topSpender[1].toFixed(2)}</small>
                        </div>
                    </div>
                )}
            </div>

            {stats.mostExpensive && (
                <div className="highlight-card">
                    <h4>💸 Most Expensive</h4>
                    <p><strong>{stats.mostExpensive.title}</strong></p>
                    <p>Rs. {stats.mostExpensive.amount.toFixed(2)} by {stats.mostExpensive.paidBy}</p>
                </div>
            )}

            {Object.keys(stats.categories).length > 0 && (
                <div className="categories-section">
                    <h4>📋 Spending by Category</h4>
                    <div className="categories-list">
                        {Object.entries(stats.categories)
                            .sort(([, a], [, b]) => b - a)
                            .map(([category, amount]) => {
                                const percentage = (amount / stats.totalExpenses) * 100
                                const categoryIcons = {
                                    food: '🍽️',
                                    transport: '🚗',
                                    accommodation: '🏨',
                                    entertainment: '🎮',
                                    other: '📦'
                                }

                                return (
                                    <div key={category} className="category-item">
                                        <div className="category-header">
                                            <span className="category-name">
                                                {categoryIcons[category]} {category.charAt(0).toUpperCase() + category.slice(1)}
                                            </span>
                                            <span className="category-amount">Rs. {amount.toFixed(2)}</span>
                                        </div>
                                        <div className="category-bar">
                                            <div
                                                className="category-fill"
                                                style={{ width: `${percentage}%` }}
                                            ></div>
                                        </div>
                                        <span className="category-percentage">{percentage.toFixed(1)}%</span>
                                    </div>
                                )
                            })}
                    </div>
                </div>
            )}
        </div>
    )
}

export default ExpenseAnalytics
