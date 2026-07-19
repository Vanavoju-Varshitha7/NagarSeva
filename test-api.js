import fetch from 'node-fetch';

async function testAPI() {
  try {
    // Test 1: Sign up
    console.log('\n=== Test 1: Sign up ===');
    const signupRes = await fetch('http://localhost:3000/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test User',
        email: 'testuser@example.com',
        password: 'testpass123',
        role: 'citizen'
      })
    });
    
    const signupData = await signupRes.json();
    console.log('Status:', signupRes.status);
    console.log('Response:', JSON.stringify(signupData, null, 2));
    
    if (!signupData.token) {
      console.error('❌ No token received!');
      return;
    }
    
    const token = signupData.token;
    console.log('✅ Token:', token);
    
    // Test 2: Get current user
    console.log('\n=== Test 2: Get current user ===');
    const meRes = await fetch('http://localhost:3000/api/auth/me', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    const meData = await meRes.json();
    console.log('Status:', meRes.status);
    console.log('Response:', JSON.stringify(meData, null, 2));
    
    // Test 3: List all complaints
    console.log('\n=== Test 3: List all complaints ===');
    const complaintsRes = await fetch('http://localhost:3000/api/complaints');
    const complaintsData = await complaintsRes.json();
    console.log('Status:', complaintsRes.status);
    console.log('Response:', JSON.stringify(complaintsData, null, 2));
    
    console.log('\n✅ All API tests completed!');
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testAPI();
