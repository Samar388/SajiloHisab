import { useState, useEffect } from 'react'
import { db, ref, push, set } from '../firebase'

function ExpenseForm({ group, groupId, onClose, prefilledData }) {
    const [title, setTitle] = useState('')
    const [amount, setAmount] = useState('')
    const [paidBy, setPaidBy] = useState('')
    const [participants, setParticipants] = useState([])

    // Prefill form when suggestion is selected
    useEffect(() => {
        if (prefilledData) {
            setTitle(prefilledData.title || '')
            setAmount(prefilledData.amount?.toString() || '')
            // Select all members by default for quick add
            setParticipants(group.members || [])
        }
    }, [prefilledData, group.members])

    const handleParticipantToggle = (member) => {
        setParticipants(prev =>
            prev.includes(member)
                ? prev.filter(p => p !== member)
                : [...prev, member]
        )
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!title.trim() || !amount || !paidBy || participants.length === 0) return

        try {
            const expensesRef = ref(db, `groups/${groupId}/expenses`)
            const newExpenseRef = push(expensesRef)

            await set(newExpenseRef, {
                title: title.trim(),
                amount: parseFloat(amount),
                paidBy,
                participants,
                createdAt: Date.now()
            })

            onClose()
        } catch (error) {
            console.error('Error adding expense:', error)
        }
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal expense-modal" onClick={(e) => e.stopPropagation()}>
                <h3>Add New Expense</h3>
                <form onSubmit={handleSubmit}>
                    <input
                        type="text"
                        placeholder="What was this expense for?"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                    />

                    <input
                        type="number"
                        placeholder="Amount (Rs.)"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        min="0"
                        step="0.01"
                        required
                    />

                    <div className="form-group">
                        <label>Who paid?</label>
                        <select
                            value={paidBy}
                            onChange={(e) => setPaidBy(e.target.value)}
                            required
                        >
                            <option value="">Select who paid</option>
                            {group.members?.map(member => (
                                <option key={member} value={member}>{member}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Who participated? (Select all that apply)</label>
                        <div className="participants-grid">
                            {group.members?.map(member => (
                                <label key={member} className="participant-checkbox">
                                    <input
                                        type="checkbox"
                                        checked={participants.includes(member)}
                                        onChange={() => handleParticipantToggle(member)}
                                    />
                                    <span>{member}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div className="modal-actions">
                        <button type="button" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit">Add Expense</button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default ExpenseForm
