// Test prediction endpoint
fetch('http://localhost:8000/predict', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    age: 28,
    bmi: 22.5,
    cycle_length: 28,
    period_length: 5,
    last_period_date: '2026-03-20',
    symptoms: ['tired']
  })
})
.then(response => response.json())
.then(data => console.log('Prediction result:', data))
.catch(error => console.error('Error:', error));