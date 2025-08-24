import { useState } from 'react'

function SmartSuggestions({ expenses, onAddExpense, members }) {
    const [showSuggestions, setShowSuggestions] = useState(false)

    const getSmartSuggestions = () => {
        const suggestions = []

        // Analyze past expenses for patterns
        const expenseHistory = Object.values(expenses)

        // Common expense amounts
        const amounts = expenseHistory.map(exp => exp.amount)
        const commonAmounts = [...new Set(amounts)]
            .filter(amount => amounts.filter(a => Math.abs(a - amount) < 50).length > 1)
            .slice(0, 3)

        // Frequent expense titles
        const titles = expenseHistory.map(exp => exp.title.toLowerCase())
        const titleCounts = {}
        titles.forEach(title => {
            titleCounts[title] = (titleCounts[title] || 0) + 1
        })

        const frequentTitles = Object.entries(titleCounts)
            .filter(([, count]) => count > 1)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 3)
            .map(([title]) => title)

        // Quick suggestions based on common scenarios
        const quickSuggestions = [
            { title: 'Lunch', amount: 500, category: 'food' },
            { title: 'Dinner', amount: 1000, category: 'food' },
            { title: 'Taxi', amount: 300, category: 'transport' },
            { title: 'Snacks', amount: 200, category: 'food' },
            { title: 'Movie tickets', amount: 800, category: 'entertainment' },
            { title: 'Coffee', amount: 150, category: 'food' }
        ]

        // Time-based suggestions
        const hour = new Date().getHours()
        let timeSuggestions = []

        if (hour >= 6 && hour <= 10) {
            timeSuggestions = [
                { title: 'Breakfast', amount: 300, category: 'food' },
                { title: 'Morning tea', amount: 100, category: 'food' }
            ]
        } else if (hour >= 11 && hour <= 14) {
            timeSuggestions = [
                { title: 'Lunch', amount: 500, category: 'food' },
                { title: 'Lunch delivery', amount: 600, category: 'food' }
            ]
        } else if (hour >= 17 && hour <= 22) {
            timeSuggestions = [
                { title: 'Dinner', amount: 1000, category: 'food' },
                { title: 'Evening snacks', amount: 250, category: 'food' }
            ]
        }

        // Combine all suggestions
        return [
            ...timeSuggestions,
            ...quickSuggestions.slice(0, 4),
            ...frequentTitles.map(title => ({
                title: title.charAt(0).toUpperCase() + title.slice(1),
                amount: Math.round(expenseHistory.find(exp => exp.title.toLowerCase() === title)?.amount || 500),
                category: 'frequent'
            }))
        ].slice(0, 8)
    }

    const handleSuggestionClick = (suggestion) => {
        onAddExpense({
            title: suggestion.title,
            amount: suggestion.amount,
            suggestedCategory: suggestion.category
        })
        setShowSuggestions(false)
    }

    const suggestions = getSmartSuggestions()

    return (
        <div className="smart-suggestions">
            <button
                className="suggestions-toggle"
                onClick={() => setShowSuggestions(!showSuggestions)}
            >
                🔮 Quick Add
            </button>

            {showSuggestions && (
                <div className="suggestions-dropdown">
                    <div className="suggestions-header">
                        <h4>Smart Suggestions</h4>
                        <span className="suggestions-subtitle">Based on your history</span>
                    </div>

                    <div className="suggestions-grid">
                        {suggestions.map((suggestion, index) => {
                            const categoryIcons = {
                                food: '🍽️',
                                transport: '🚗',
                                entertainment: '🎮',
                                frequent: '⭐',
                                other: '📦'
                            }

                            return (
                                <div
                                    key={index}
                                    className="suggestion-item"
                                    onClick={() => handleSuggestionClick(suggestion)}
                                >
                                    <span className="suggestion-icon">
                                        {categoryIcons[suggestion.category] || '📦'}
                                    </span>
                                    <div className="suggestion-content">
                                        <span className="suggestion-title">{suggestion.title}</span>
                                        <span className="suggestion-amount">Rs. {suggestion.amount}</span>
                                    </div>
                                </div>
                            )
                        })}
                    </div>

                    <div className="suggestions-footer">
                        <button
                            className="custom-expense-btn"
                            onClick={() => {
                                onAddExpense({})
                                setShowSuggestions(false)
                            }}
                        >
                            ➕ Custom Expense
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}

export default SmartSuggestions
