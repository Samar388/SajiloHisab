import { useState } from 'react'
import { db, ref, push, set } from '../firebase'
import JoinGroup from './JoinGroup'

export function GroupList({ groups, onSelectGroup }) {
    const [showCreateForm, setShowCreateForm] = useState(false)
    const [showJoinForm, setShowJoinForm] = useState(false)
    const [newGroupName, setNewGroupName] = useState('')
    const [members, setMembers] = useState('')

    const handleCreateGroup = async (e) => {
        e.preventDefault()
        if (!newGroupName.trim() || !members.trim()) return

        const membersList = members.split(',').map(m => m.trim()).filter(m => m)

        try {
            const groupsRef = ref(db, 'groups')
            const newGroupRef = push(groupsRef)

            await set(newGroupRef, {
                name: newGroupName,
                members: membersList,
                expenses: {},
                createdAt: Date.now()
            })

            setNewGroupName('')
            setMembers('')
            setShowCreateForm(false)
        } catch (error) {
            console.error('Error creating group:', error)
        }
    }

    const handleJoinGroup = (groupId) => {
        onSelectGroup(groupId)
    }

    const groupsArray = Object.entries(groups || {})

    return (
        <div className="group-list">
            <div className="section-header">
                <h2>Your Groups</h2>
                <div className="group-actions">
                    <button
                        className="join-btn"
                        onClick={() => setShowJoinForm(true)}
                    >
                        🚪 Join Group
                    </button>
                    <button
                        className="create-btn"
                        onClick={() => setShowCreateForm(true)}
                    >
                        + New Group
                    </button>
                </div>
            </div>

            {showJoinForm && (
                <JoinGroup
                    onGroupJoined={handleJoinGroup}
                    onClose={() => setShowJoinForm(false)}
                />
            )}

            {showCreateForm && (
                <div className="modal-overlay" onClick={() => setShowCreateForm(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <h3>Create New Group</h3>
                        <form onSubmit={handleCreateGroup}>
                            <input
                                type="text"
                                placeholder="Group name (e.g., Trip to Pokhara)"
                                value={newGroupName}
                                onChange={(e) => setNewGroupName(e.target.value)}
                                required
                            />
                            <textarea
                                placeholder="Members (comma separated)&#10;e.g., Samaya, Aashish, Pratik"
                                value={members}
                                onChange={(e) => setMembers(e.target.value)}
                                required
                            />
                            <div className="modal-actions">
                                <button type="button" onClick={() => setShowCreateForm(false)}>
                                    Cancel
                                </button>
                                <button type="submit">Create Group</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="groups-grid">
                {groupsArray.length === 0 ? (
                    <div className="empty-state">
                        <p>No groups yet. Create your first group or join an existing one!</p>
                    </div>
                ) : (
                    groupsArray.map(([groupId, group]) => (
                        <div
                            key={groupId}
                            className="group-card"
                            onClick={() => onSelectGroup(groupId)}
                        >
                            <h3>{group.name}</h3>
                            <p>{group.members?.length || 0} members</p>
                            <div className="group-members">
                                {group.members?.slice(0, 3).map((member, index) => (
                                    <span key={index} className="member-tag">
                                        {member}
                                    </span>
                                ))}
                                {group.members?.length > 3 && (
                                    <span className="member-tag">+{group.members.length - 3}</span>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}

export default GroupList
