import fetch from 'node-fetch';

const API_BASE = 'http://localhost:3000/api';

// Test data
const testUser = {
  username: 'testuser',
  email: 'test@example.com',
  password: 'TestPass123',
  firstName: 'Test',
  lastName: 'User'
};

let authToken = '';
let projectId = '';
let fileId = '';

async function testAPI() {
  console.log('🧪 Starting API Tests...\n');

  try {
    // Test 1: Health Check
    console.log('1. Testing Health Check...');
    const healthResponse = await fetch('http://localhost:3000/health');
    const healthData = await healthResponse.json();
    console.log('✅ Health Check:', healthData.message);

    // Test 2: User Registration
    console.log('\n2. Testing User Registration...');
    const registerResponse = await fetch(`${API_BASE}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testUser)
    });
    const registerData = await registerResponse.json();
    
    if (registerData.success) {
      console.log('✅ User Registration:', registerData.message);
      authToken = registerData.data.token;
    } else {
      console.log('❌ User Registration Failed:', registerData.message);
    }

    // Test 3: User Login
    console.log('\n3. Testing User Login...');
    const loginResponse = await fetch(`${API_BASE}/users/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testUser.email,
        password: testUser.password
      })
    });
    const loginData = await loginResponse.json();
    
    if (loginData.success) {
      console.log('✅ User Login:', loginData.message);
      authToken = loginData.data.token;
    } else {
      console.log('❌ User Login Failed:', loginData.message);
    }

    // Test 4: Get User Profile
    console.log('\n4. Testing Get User Profile...');
    const profileResponse = await fetch(`${API_BASE}/users/profile`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    const profileData = await profileResponse.json();
    
    if (profileData.success) {
      console.log('✅ Get Profile:', profileData.data.user.username);
    } else {
      console.log('❌ Get Profile Failed:', profileData.message);
    }

    // Test 5: Create Project
    console.log('\n5. Testing Create Project...');
    const projectResponse = await fetch(`${API_BASE}/projects`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({
        name: 'Test Project',
        description: 'A test project for API testing',
        isPublic: false,
        tags: ['test', 'api']
      })
    });
    const projectData = await projectResponse.json();
    
    if (projectData.success) {
      console.log('✅ Create Project:', projectData.message);
      projectId = projectData.data.project._id;
    } else {
      console.log('❌ Create Project Failed:', projectData.message);
    }

    // Test 6: Get Project
    console.log('\n6. Testing Get Project...');
    const getProjectResponse = await fetch(`${API_BASE}/projects/${projectId}`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    const getProjectData = await getProjectResponse.json();
    
    if (getProjectData.success) {
      console.log('✅ Get Project:', getProjectData.data.project.name);
    } else {
      console.log('❌ Get Project Failed:', getProjectData.message);
    }

    // Test 7: Create File
    console.log('\n7. Testing Create File...');
    const fileResponse = await fetch(`${API_BASE}/files`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({
        name: 'App.js',
        path: 'src/App.js',
        type: 'file',
        content: 'import React from "react";\n\nexport default App;',
        project: projectId
      })
    });
    const fileData = await fileResponse.json();
    
    if (fileData.success) {
      console.log('✅ Create File:', fileData.message);
      fileId = fileData.data.file._id;
    } else {
      console.log('❌ Create File Failed:', fileData.message);
    }

    // Test 8: Update File
    console.log('\n8. Testing Update File...');
    const updateFileResponse = await fetch(`${API_BASE}/files/${fileId}`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({
        content: 'import React from "react";\n\nconst App = () => {\n  return <div>Hello World!</div>;\n};\n\nexport default App;'
      })
    });
    const updateFileData = await updateFileResponse.json();
    
    if (updateFileData.success) {
      console.log('✅ Update File:', updateFileData.message);
    } else {
      console.log('❌ Update File Failed:', updateFileData.message);
    }

    console.log('\n🎉 All API tests completed!');

  } catch (error) {
    console.error('❌ Test Error:', error.message);
  }
}

// Run tests if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  testAPI();
}

export default testAPI;
