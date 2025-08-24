import { useState } from 'react'
import { db, ref, get, update } from '../firebase'

function JoinGroup({ onGroupJoined, onClose }) {
    const [joinMethod, setJoinMethod] = useState('code') // 'code' or 'link'
    const [groupCode, setGroupCode] = useState('')
    const [memberName, setMemberName] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    // Extract group ID from URL if it's a link
    const extractGroupIdFromUrl = (url) => {
        try {
            const urlObj = new URL(url)
            return urlObj.searchParams.get('join')
        } catch {
            return null
        }
    }

    const handleJoinGroup = async (e) => {
        e.preventDefault()
        if (!memberName.trim()) {
            setError('Please enter your name')
            return
        }

        setLoading(true)
        setError('')

        try {
            let groupId = groupCode.trim()

            // If it's a URL, extract the group ID
            if (joinMethod === 'link' && groupCode.includes('join=')) {
                groupId = extractGroupIdFromUrl(groupCode)
            }

            if (!groupId) {
                setError('Invalid group code or link')
                setLoading(false)
                return
            }

            // Check if group exists
            const groupRef = ref(db, `groups/${groupId}`)
            const snapshot = await get(groupRef)

            if (!snapshot.exists()) {
                setError('Group not found. Please check the code/link.')
                setLoading(false)
                return
            }

            const groupData = snapshot.val()

            // Check if member already exists
            if (groupData.members?.includes(memberName.trim())) {
                setError('A member with this name already exists in the group')
                setLoading(false)
                return
            }

            // Add member to group
            const updatedMembers = [...(groupData.members || []), memberName.trim()]
            await update(groupRef, {
                members: updatedMembers,
                lastJoined: {
                    name: memberName.trim(),
                    joinedAt: Date.now()
                }
            })

            // Call the callback with group ID to navigate to it
            onGroupJoined(groupId)
            onClose()

        } catch (error) {
            console.error('Error joining group:', error)
            setError('Failed to join group. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal join-modal" onClick={(e) => e.stopPropagation()}>
                <h3>🚪 Join Existing Group</h3>
                <p>Join a group that someone has shared with you</p>

                <div className="join-method-tabs">
                    <button
                        className={`method-tab ${joinMethod === 'code' ? 'active' : ''}`}
                        onClick={() => setJoinMethod('code')}
                    >
                        📋 Group Code
                    </button>
                    <button
                        className={`method-tab ${joinMethod === 'link' ? 'active' : ''}`}
                        onClick={() => setJoinMethod('link')}
                    >
                        🔗 Invite Link
                    </button>
                </div>

                <form onSubmit={handleJoinGroup}>
                    <input
                        type="text"
                        placeholder="Your name"
                        value={memberName}
                        onChange={(e) => setMemberName(e.target.value)}
                        required
                        className="member-name-input"
                    />

                    {joinMethod === 'code' ? (
                        <input
                            type="text"
                            placeholder="Enter group code (e.g., -NXgH7K...)"
                            value={groupCode}
                            onChange={(e) => setGroupCode(e.target.value)}
                            required
                        />
                    ) : (
                        <textarea
                            placeholder="Paste the full invite link here"
                            value={groupCode}
                            onChange={(e) => setGroupCode(e.target.value)}
                            required
                            rows="3"
                        />
                    )}

                    {error && (
                        <div className="error-message">
                            ⚠️ {error}
                        </div>
                    )}

                    <div className="modal-actions">
                        <button type="button" onClick={onClose} disabled={loading}>
                            Cancel
                        </button>
                        <button type="submit" disabled={loading}>
                            {loading ? '🔄 Joining...' : '🚀 Join Group'}
                        </button>
                    </div>
                </form>

                <div className="join-help">
                    <h4>💡 How to join a group:</h4>
                    <ul>
                        <li><strong>Group Code:</strong> Ask the group creator for the group ID</li>
                        <li><strong>Invite Link:</strong> Click on a shared link or paste it here</li>
                        <li><strong>QR Code:</strong> Scan the QR code shared by group members</li>
                    </ul>
                </div>
            </div>
        </div>
    )
}

export default JoinGroup
