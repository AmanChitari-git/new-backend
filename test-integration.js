const fetch = require('node-fetch');

async function testFullIntegration() {
    console.log('Testing full integration: Frontend -> Backend -> Python XGBoost');

    // First, create a user profile (simulate settings form)
    const userData = {
        name: "Test User",
        email: "test@example.com",
        age: 28,
        bmi: 22.0, // height: 165cm, weight: 60kg -> BMI calculation
        cycle_length: 28,
        period_length: 5,
        last_period_date: "2024-03-20",
        symptoms: ["cramps", "fatigue"]
    };

    try {
        console.log('1. Creating user profile...');
        const userResponse = await fetch('http://localhost:8000/users', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });

        if (!userResponse.ok) {
            throw new Error(`User creation failed: ${userResponse.status}`);
        }

        const user = await userResponse.json();
        console.log('✓ User created:', user._id);

        // Now get prediction (simulate prediction page)
        console.log('2. Getting prediction...');
        const predictionResponse = await fetch(`http://localhost:8000/predictions/${user._id}`);

        if (!predictionResponse.ok) {
            throw new Error(`Prediction failed: ${predictionResponse.status}`);
        }

        const prediction = await predictionResponse.json();
        console.log('✓ Prediction result:', prediction);

        console.log('🎉 Full integration test PASSED!');
        console.log('XGBoost model is working end-to-end');

    } catch (error) {
        console.error('❌ Integration test FAILED:', error.message);
    }
}

testFullIntegration();