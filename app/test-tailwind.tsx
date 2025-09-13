'use client';

export default function TestTailwind() {
  return (
    <div className="min-h-screen bg-blue-100 p-8">
      <h1 className="text-4xl font-bold text-blue-800 mb-4">
        Tailwind CSS Test
      </h1>
      <p className="text-lg text-gray-700">
        If you see this text with blue background and proper styling, Tailwind CSS is working!
      </p>
      <button className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors">
        Test Button
      </button>
    </div>
  );
}
