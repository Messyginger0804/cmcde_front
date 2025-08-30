import React from 'react';

export default function AuthHeader({ title }) {
  return (
    <h2 className="text-xl sm:text-2xl font-bold mb-6 text-white text-center flex items-center justify-center gap-2">
      <img src="/logo.jpeg" alt="Logo" width={48} height={48} className="rounded-full" />
      {title}
    </h2>
  );
}