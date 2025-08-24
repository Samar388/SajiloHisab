import { useState, useEffect } from 'react'
import './App.css'
import GroupList from './components/GroupList'
import GroupView from './components/GroupView'
import { db, ref, onValue } from './firebase'

function App() {
  const [groups, setGroups] = useState({})
  const [selectedGroup, setSelectedGroup] = useState(null)

  useEffect(() => {
    const groupsRef = ref(db, 'groups')
    const unsubscribe = onValue(groupsRef, (snapshot) => {
      const data = snapshot.val()
      setGroups(data || {})
    })

    return () => unsubscribe()
  }, [])

  // Handle URL-based group joining
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search)
    const joinGroupId = urlParams.get('join')

    if (joinGroupId && groups[joinGroupId]) {
      setSelectedGroup(joinGroupId)
      // Clear the URL parameter
      window.history.replaceState({}, document.title, window.location.pathname)
    }
  }, [groups])

  return (
    <div className="app">
      <header className="app-header">
        <h1>💰 Sajilo Hisab</h1>
        {selectedGroup && (
          <button
            className="back-btn"
            onClick={() => setSelectedGroup(null)}
          >
            ← Back to Groups
          </button>
        )}
      </header>

      <main className="app-main">
        {selectedGroup ? (
          <GroupView
            group={groups[selectedGroup]}
            groupId={selectedGroup}
          />
        ) : (
          <GroupList
            groups={groups}
            onSelectGroup={setSelectedGroup}
          />
        )}
      </main>
    </div>
  )
}

export default App
