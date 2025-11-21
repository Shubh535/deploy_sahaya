"use client";
import React from "react";
import { useAuth } from "./AuthProvider";
import { getAuth, signInWithPopup, GoogleAuthProvider, signOut } from "firebase/auth";
import { app as getApp } from "../firebaseClient";

export default function SignInButton() {
  const { user, loading } = useAuth();

  const handleSignIn = async () => {
    if (typeof window === 'undefined') return;
    const auth = getAuth(getApp());
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  const handleSignOut = async () => {
    if (typeof window === 'undefined') return;
    const auth = getAuth(getApp());
    await signOut(auth);
  };

  if (loading) return null;
  if (user) {
    return (
      <button
        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors duration-200 shadow-md hover:shadow-lg"
        onClick={handleSignOut}
      >
        Sign Out
      </button>
    );
  }
  return (
    <button
      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors duration-200 shadow-md hover:shadow-lg"
      onClick={handleSignIn}
    >
      Sign In
    </button>
  );
}
