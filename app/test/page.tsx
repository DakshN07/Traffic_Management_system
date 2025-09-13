export default function TestPage() {
  return (
    <div className="min-h-screen bg-blue-100 p-8">
      <h1 className="text-4xl font-bold text-blue-800 mb-4">
        Tailwind CSS Test Page
      </h1>
      <p className="text-lg text-gray-700 mb-6">
        If you see this text with blue background and proper styling, Tailwind CSS is working!
      </p>
      <div className="flex gap-4">
        <button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors">
          Primary Button
        </button>
        <button className="px-4 py-2 bg-white border border-gray-300 rounded hover:bg-gray-50 transition-colors">
          Secondary Button
        </button>
      </div>
      <div className="mt-8 p-6 bg-white rounded-lg shadow">
        <h2 className="text-2xl font-semibold mb-4">Test Card</h2>
        <p className="text-gray-600">
          This is a test card with shadow and rounded corners.
        </p>
      </div>
    </div>
  );
}
