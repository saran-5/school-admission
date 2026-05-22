#!/bin/bash
# School Admission System - Startup Script
# Run this from the project root: school-admission/

echo "🏫 School Admission System"
echo "=========================="
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
  echo "❌ Node.js is required. Install from https://nodejs.org"
  exit 1
fi

# Check MongoDB
if ! command -v mongod &> /dev/null && ! pgrep mongod &> /dev/null; then
  echo "⚠️  MongoDB may not be running."
  echo "   Install MongoDB from https://www.mongodb.com/try/download/community"
  echo "   Then start it: sudo systemctl start mongod"
  echo ""
fi

echo "📦 Installing backend dependencies..."
cd backend && npm install --silent
echo "✅ Backend ready"

echo ""
echo "📦 Installing frontend dependencies..."
cd ../frontend && npm install --silent
echo "✅ Frontend ready"

echo ""
echo "🚀 Starting servers..."
echo "   Backend:  http://localhost:5000"
echo "   Frontend: http://localhost:3000"
echo ""
echo "🔐 Login credentials: admin / admin123"
echo ""

# Start backend in background
cd ../backend && node server.js &
BACKEND_PID=$!

# Start frontend
cd ../frontend && npm run dev &
FRONTEND_PID=$!

echo "Press Ctrl+C to stop both servers"

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo ''; echo 'Servers stopped.'" EXIT
wait
