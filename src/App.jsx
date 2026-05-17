import { useState, useCallback } from 'react';
import Header from './components/Header';
import AdminPanel from './components/AdminPanel';
import SpinningWheel from './components/SpinningWheel';
import './App.css';

export default function App() {
  const [participants, setParticipants] = useState([]);
  const [activeTab, setActiveTab] = useState('admin');

  const handleCSVData = useCallback((data) => {
    setParticipants(data);
  }, []);

  const updateParticipant = useCallback((index, updates) => {
    setParticipants((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], ...updates };
      return next;
    });
  }, []);

  const clearParticipants = useCallback(() => {
    setParticipants([]);
  }, []);

  const handleAddParticipant = useCallback((name) => {
    setParticipants((prev) => [
      ...prev,
      { name, rsvpDate: '', attending: true, weight: 1 },
    ]);
  }, []);

  const attending = participants.filter((p) => p.attending);

  return (
    <div className="app">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        participantCount={attending.length}
      />
      <main className="main-content">
        {activeTab === 'admin' ? (
          <AdminPanel
            participants={participants}
            onCSVData={handleCSVData}
            onUpdateParticipant={updateParticipant}
            onClearParticipants={clearParticipants}
            onAddParticipant={handleAddParticipant}
          />
        ) : (
          <SpinningWheel participants={participants} />
        )}
      </main>
    </div>
  );
}
