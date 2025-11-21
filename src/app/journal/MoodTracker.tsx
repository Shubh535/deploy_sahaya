"use client";
import React, { useState, useEffect } from "react";
import { apiRequest } from "../utils/apiClient";

interface MoodEntry {
  id: string;
  mood: number;
  note: string;
  createdAt: string;
}

export default function MoodTracker({ onBack }: { onBack: () => void }) {
  const [mood, setMood] = useState<number>(5);
  const [note, setNote] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [weeklyMoods, setWeeklyMoods] = useState<MoodEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWeeklyMoods();
  }, []);

  const loadWeeklyMoods = async () => {
    try {
      const response = await apiRequest('/journal/mood');
      const moods = response.moodEntries || [];
      console.log('Loaded moods:', moods); // Debug log
      // Get last 7 days
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const recentMoods = moods.filter((m: MoodEntry) => 
        new Date(m.createdAt) >= sevenDaysAgo
      );
      console.log('Recent moods (last 7 days):', recentMoods); // Debug log
      setWeeklyMoods(recentMoods);
    } catch (error) {
      console.error('Error loading moods:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await apiRequest('/journal/mood', {
        method: 'POST',
        body: JSON.stringify({ mood, note, emotions: [], triggers: [] }),
      });
      alert('Mood tracked successfully! ✨');
      setMood(5);
      setNote("");
      loadWeeklyMoods(); // Refresh the graph
      onBack();
    } catch (error) {
      console.error('Error saving mood:', error);
      alert('Failed to save mood. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const getMoodEmoji = (value: number) => {
    if (value <= 2) return "😢";
    if (value <= 4) return "😔";
    if (value <= 6) return "😐";
    if (value <= 8) return "🙂";
    return "😊";
  };

  const getMoodLabel = (value: number) => {
    if (value <= 2) return "Very Low";
    if (value <= 4) return "Low";
    if (value <= 6) return "Okay";
    if (value <= 8) return "Good";
    return "Excellent";
  };

  const getLast7Days = () => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      days.push(date);
    }
    return days;
  };

  const getMoodForDay = (date: Date) => {
    const dayStr = date.toDateString();
    const dayMoods = weeklyMoods.filter(m => 
      new Date(m.createdAt).toDateString() === dayStr
    );
    if (dayMoods.length === 0) return null;
    // Return average if multiple entries
    const avg = dayMoods.reduce((sum, m) => sum + m.mood, 0) / dayMoods.length;
    return Math.round(avg);
  };

  return (
    <div className="max-w-4xl mx-auto px-4">
      <div className="mb-6 text-center">
        <button
          onClick={onBack}
          className="text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
        >
          ← Back
        </button>
      </div>

      {/* Weekly Mood Graph */}
      {!loading && (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 mb-6">
          <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 mb-4 text-center">
            📊 Your Week at a Glance
          </h3>
          {weeklyMoods.length === 0 ? (
            <div className="text-center py-8 text-slate-500 dark:text-slate-400">
              <div className="text-5xl mb-4">📈</div>
              <p>No mood entries yet this week.</p>
              <p className="text-sm mt-2">Start tracking below to see your progress!</p>
            </div>
          ) : (
            <>
              <div className="flex justify-around items-end h-48 gap-2">
                {getLast7Days().map((date, index) => {
                  const dayMood = getMoodForDay(date);
                  const height = dayMood ? (dayMood / 10) * 100 : 0;
                  const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
                  
                  return (
                    <div key={index} className="flex flex-col items-center flex-1">
                      <div className="flex flex-col items-center justify-end h-40 w-full">
                        {dayMood ? (
                          <div 
                            className="flex items-center justify-center transition-all duration-300"
                            style={{ height: `${height}%`, minHeight: '40px' }}
                          >
                            <div className="text-4xl transform hover:scale-125 transition-transform cursor-pointer" title={`Mood: ${dayMood}/10`}>
                              {getMoodEmoji(dayMood)}
                            </div>
                          </div>
                        ) : (
                          <div className="text-2xl text-slate-300 dark:text-slate-600">
                            ·
                          </div>
                        )}
                      </div>
                      <div className="text-xs font-medium text-slate-600 dark:text-slate-400 mt-2">
                        {dayName}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-500">
                        {date.getDate()}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 text-center text-sm text-slate-500 dark:text-slate-400">
                {weeklyMoods.length} {weeklyMoods.length === 1 ? 'entry' : 'entries'} this week
              </div>
            </>
          )}
        </div>
      )}

      {/* Mood Tracker Form */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-8">
        <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-200 mb-2 text-center">
          Track Your Mood
        </h2>
        <p className="text-slate-600 dark:text-slate-400 text-center mb-8">
          How are you feeling right now?
        </p>

        <div className="mb-8 text-center">
          <div className="text-8xl mb-4">{getMoodEmoji(mood)}</div>
          <div className="text-4xl font-bold text-slate-800 dark:text-slate-200 mb-2">
            {mood}/10
          </div>
          <div className="text-xl text-slate-600 dark:text-slate-400">
            {getMoodLabel(mood)}
          </div>
        </div>

        <div className="mb-8">
          <input
            type="range"
            min="1"
            max="10"
            value={mood}
            onChange={(e) => setMood(Number(e.target.value))}
            className="w-full h-3 bg-gradient-to-r from-red-200 via-yellow-200 to-green-200 rounded-lg appearance-none cursor-pointer"
            style={{
              background: `linear-gradient(to right, #fecaca 0%, #fef08a 50%, #bbf7d0 100%)`
            }}
          />
          <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mt-2">
            <span>😢 Very Low</span>
            <span>😊 Excellent</span>
          </div>
        </div>

        <div className="mb-8">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Add a note (optional)
          </label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="What's contributing to your mood today?"
            className="w-full p-4 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 resize-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            rows={4}
          />
        </div>

        <div className="text-center">
          <button
            onClick={handleSave}
            disabled={saving}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:from-slate-400 disabled:to-slate-400 text-white px-10 py-4 rounded-lg transition-all font-semibold text-lg shadow-lg hover:shadow-xl transform hover:scale-105"
          >
            {saving ? 'Saving...' : '💾 Save Mood'}
          </button>
        </div>
      </div>
    </div>
  );
}