import { useState, useEffect } from 'react'
import { db, ref, push, set, onValue } from '../firebase'

function BalanceView({ balances, groupId, members }) {
    const [settlements, setSettlements] = useState({})
    const [showPaymentMode, setShowPaymentMode] = useState(false)
    const [selectedSettlement, setSelectedSettlement] = useState(null)

    // Load existing settlements
    useEffect(() => {
        if (!groupId) return

        const settlementsRef = ref(db, `groups/${groupId}/settlements`)
        const unsubscribe = onValue(settlementsRef, (snapshot) => {
            const data = snapshot.val()
            setSettlements(data || {})
        })

        return () => unsubscribe()
    }, [groupId])

    // Calculate balances adjusted for settlements
    const getAdjustedBalances = () => {
        const adjustedBalances = { ...balances }

        Object.values(settlements).forEach(settlement => {
            adjustedBalances[settlement.from] += settlement.amount
            adjustedBalances[settlement.to] -= settlement.amount
        })

        return adjustedBalances
    }

    const getSettlementSuggestions = () => {
        const suggestions = []
        const positiveBalances = []
        const negativeBalances = []
        const adjustedBalances = getAdjustedBalances()

        Object.entries(adjustedBalances).forEach(([person, balance]) => {
            if (balance > 0.01) {
                positiveBalances.push({ person, amount: balance })
            } else if (balance < -0.01) {
                negativeBalances.push({ person, amount: Math.abs(balance) })
            }
        })

        // Sort by amount to optimize settlements
        positiveBalances.sort((a, b) => b.amount - a.amount)
        negativeBalances.sort((a, b) => b.amount - a.amount)

        // Generate settlement suggestions
        let i = 0, j = 0
        while (i < positiveBalances.length && j < negativeBalances.length) {
            const creditor = positiveBalances[i]
            const debtor = negativeBalances[j]

            const settlementAmount = Math.min(creditor.amount, debtor.amount)

            suggestions.push({
                from: debtor.person,
                to: creditor.person,
                amount: settlementAmount
            })

            creditor.amount -= settlementAmount
            debtor.amount -= settlementAmount

            if (creditor.amount < 0.01) i++
            if (debtor.amount < 0.01) j++
        }

        return suggestions
    }

    const handleSettle = async (settlement, paymentMethod = 'cash') => {
        try {
            const settlementsRef = ref(db, `groups/${groupId}/settlements`)
            const newSettlementRef = push(settlementsRef)

            await set(newSettlementRef, {
                ...settlement,
                paymentMethod,
                settledAt: Date.now(),
                id: newSettlementRef.key
            })

            setShowPaymentMode(false)
            setSelectedSettlement(null)
        } catch (error) {
            console.error('Error settling payment:', error)
        }
    }

    const openPaymentMode = (settlement) => {
        setSelectedSettlement(settlement)
        setShowPaymentMode(true)
    }

    const suggestions = getSettlementSuggestions()
    const adjustedBalances = getAdjustedBalances()

    return (
        <div className="balance-view">
            <h3>Current Balances</h3>

            <div className="balances-list">
                {Object.entries(adjustedBalances).map(([person, balance]) => (
                    <div key={person} className={`balance-item ${balance > 0 ? 'positive' : balance < 0 ? 'negative' : 'neutral'}`}>
                        <span className="person-name">{person}</span>
                        <span className="balance-amount">
                            {balance > 0.01 && `Gets Rs. ${balance.toFixed(2)}`}
                            {balance < -0.01 && `Owes Rs. ${Math.abs(balance).toFixed(2)}`}
                            {Math.abs(balance) <= 0.01 && 'All settled up! 🎉'}
                        </span>
                    </div>
                ))}
            </div>

            {/* Settlement History */}
            {Object.keys(settlements).length > 0 && (
                <div className="settlement-history">
                    <h3>Recent Settlements</h3>
                    <div className="history-list">
                        {Object.values(settlements)
                            .sort((a, b) => b.settledAt - a.settledAt)
                            .slice(0, 5)
                            .map((settlement, index) => (
                                <div key={index} className="history-item">
                                    <span>
                                        {settlement.from} paid {settlement.to} Rs. {settlement.amount.toFixed(2)}
                                    </span>
                                    <div className="settlement-meta">
                                        <span className="payment-method">{settlement.paymentMethod || 'cash'}</span>
                                        <span className="settlement-date">
                                            {new Date(settlement.settledAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>
                            ))}
                    </div>
                </div>
            )}

            {suggestions.length > 0 && (
                <div className="settlements-section">
                    <h3>Suggested Settlements</h3>
                    <div className="settlements-list">
                        {suggestions.map((settlement, index) => (
                            <div key={index} className="settlement-card">
                                <div className="settlement-info">
                                    <strong>{settlement.from}</strong> pays <strong>{settlement.to}</strong>
                                    <span className="settlement-amount">Rs. {settlement.amount.toFixed(2)}</span>
                                </div>
                                <button
                                    className="settle-btn"
                                    onClick={() => openPaymentMode(settlement)}
                                >
                                    Mark as Settled
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Payment Method Modal */}
            {showPaymentMode && selectedSettlement && (
                <div className="modal-overlay" onClick={() => setShowPaymentMode(false)}>
                    <div className="modal payment-modal" onClick={(e) => e.stopPropagation()}>
                        <h3>How was this paid?</h3>
                        <p>
                            <strong>{selectedSettlement.from}</strong> pays <strong>{selectedSettlement.to}</strong>
                            <br />
                            <span className="amount-highlight">Rs. {selectedSettlement.amount.toFixed(2)}</span>
                        </p>

                        <div className="payment-methods">
                            <button
                                className="payment-btn cash"
                                onClick={() => handleSettle(selectedSettlement, 'cash')}
                            >
                                💵 Cash
                            </button>
                            <button
                                className="payment-btn esewa"
                                onClick={() => handleSettle(selectedSettlement, 'esewa')}
                            >
                                📱 eSewa
                            </button>
                            <button
                                className="payment-btn khalti"
                                onClick={() => handleSettle(selectedSettlement, 'khalti')}
                            >
                                💜 Khalti
                            </button>
                            <button
                                className="payment-btn bank"
                                onClick={() => handleSettle(selectedSettlement, 'bank_transfer')}
                            >
                                🏦 Bank Transfer
                            </button>
                            <button
                                className="payment-btn other"
                                onClick={() => handleSettle(selectedSettlement, 'other')}
                            >
                                💳 Other
                            </button>
                        </div>

                        <button
                            className="cancel-btn"
                            onClick={() => setShowPaymentMode(false)}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}

            {suggestions.length === 0 && (
                <div className="all-settled">
                    <h3>🎉 All settled up!</h3>
                    <p>Everyone is even. Great job managing your expenses!</p>
                </div>
            )}
        </div>
    )
}

export default BalanceView
