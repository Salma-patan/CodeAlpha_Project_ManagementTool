#!/bin/bash
echo "============================================"
echo "  ⚡ ProjectFlow - Starting Application"
echo "============================================"
echo ""

# Start backend
echo "Starting Backend on port 5000..."
cd "$(dirname "$0")/backend"
npm install --silent
npm start &
BACKEND_PID=$!

sleep 3

# Start frontend
echo "Starting Frontend on port 3000..."
cd "$(dirname "$0")/frontend"
npm install --silent
npm run dev &
FRONTEND_PID=$!

sleep 3

echo ""
echo "============================================"
echo "  ✅ ProjectFlow is Running!"
echo "  Open: http://localhost:3000"
echo "============================================"
echo ""
echo "Demo Accounts:"
echo "  Admin:       admin@projectflow.com / admin123"
echo "  Team Leader: lead@projectflow.com  / lead123"
echo "  Member:      dev@projectflow.com   / dev123"
echo "  Client:      client@projectflow.com / client123"
echo ""
echo "Press Ctrl+C to stop all servers."

# Wait for both
wait $BACKEND_PID $FRONTEND_PID
