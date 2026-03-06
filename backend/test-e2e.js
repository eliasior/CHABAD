const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function runTests() {
    console.log('--- Starting E2E Tenant Isolation Tests ---');

    try {
        // 1. Register Tenant A
        console.log('Registering Tenant A...');
        const resA = await axios.post(`${API_URL}/auth/register-synagogue`, {
            synagogueName: 'Synagogue A',
            userName: 'Admin A',
            email: `adminA_${Date.now()}@test.com`,
            password: 'password123'
        });
        const tokenA = resA.data.token;
        console.log('Tenant A registered successfully.');

        // 2. Register Tenant B
        console.log('Registering Tenant B...');
        const resB = await axios.post(`${API_URL}/auth/register-synagogue`, {
            synagogueName: 'Synagogue B',
            userName: 'Admin B',
            email: `adminB_${Date.now()}@test.com`,
            password: 'password123'
        });
        const tokenB = resB.data.token;
        console.log('Tenant B registered successfully.');

        // Function to create axios instance with token
        const clientA = axios.create({ headers: { Authorization: `Bearer ${tokenA}` } });
        const clientB = axios.create({ headers: { Authorization: `Bearer ${tokenB}` } });

        // 3. Create Member for Tenant A
        console.log('Creating Member in Tenant A...');
        await clientA.post(`${API_URL}/members`, {
            firstName: 'MemberA_First',
            lastName: 'MemberA_Last',
            phone: '111-111-1111'
        });

        // 4. Create Member for Tenant B
        console.log('Creating Member in Tenant B...');
        await clientB.post(`${API_URL}/members`, {
            firstName: 'MemberB_First',
            lastName: 'MemberB_Last',
            phone: '222-222-2222'
        });

        // 5. Verify Isolation - Fetch Members
        console.log('Fetching Members for Tenant A...');
        const fetchA = await clientA.get(`${API_URL}/members`);
        const membersA = fetchA.data;

        console.log('Fetching Members for Tenant B...');
        const fetchB = await clientB.get(`${API_URL}/members`);
        const membersB = fetchB.data;

        let passed = true;

        if (membersA.length !== 1 || membersA[0].firstName !== 'MemberA_First') {
            console.error('❌ Tenant A fetch failed or leaked data:', membersA);
            passed = false;
        } else {
            console.log('✅ Tenant A correctly isolated its members.');
        }

        if (membersB.length !== 1 || membersB[0].firstName !== 'MemberB_First') {
            console.error('❌ Tenant B fetch failed or leaked data:', membersB);
            passed = false;
        } else {
            console.log('✅ Tenant B correctly isolated its members.');
        }

        // Test identical thing for expenses
        console.log('Creating Expense in Tenant A...');
        await clientA.post(`${API_URL}/expenses`, { amount: 150.0, category: 'חשמל', description: 'Electric Bill A' });

        console.log('Fetching Expenses for Tenant B...');
        const expensesB = await clientB.get(`${API_URL}/expenses`);
        if (expensesB.data.length !== 0) {
            console.error('❌ Tenant B saw Tenant A\'s expenses:', expensesB.data);
            passed = false;
        } else {
            console.log('✅ Tenant B correctly isolated from Tenant A\'s expenses.');
        }

        if (passed) {
            console.log('🎉 All isolation tests passed effectively! 🎉');
        } else {
            console.log('⚠️ Some isolation tests failed.');
        }

    } catch (err) {
        console.error('Test script encountered an error:', err.response?.data || err.message);
    }
}

runTests();
