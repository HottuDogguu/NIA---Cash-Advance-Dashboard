function App() {
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white shadow-lg rounded-xl p-8 max-w-sm w-full">
        <h1 className="text-2xl font-bold text-blue-600 mb-2">
          Tailwind is working 🎉
        </h1>
        <p className="text-gray-600 mb-4">
          If this card has a shadow, rounded corners, and centered layout, your setup is good.
        </p>
        <button className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition">
          Test Button
        </button>
      </div>
    </div>
  );
}

export default App;