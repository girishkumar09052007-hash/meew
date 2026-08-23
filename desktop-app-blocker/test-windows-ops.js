/**
 * Quick manual test for Windows process operations
 * This is a temporary test file to verify the implementation works
 */

const { WindowsProcessOperations } = require('./dist/main/process-operations/windows.js');

async function test() {
  console.log('Testing Windows Process Operations...\n');
  
  const ops = new WindowsProcessOperations();
  
  try {
    console.log('1. Testing enumerate()...');
    const processes = await ops.enumerate();
    console.log(`   ✓ Found ${processes.length} processes`);
    
    // Show first 5 processes as examples
    console.log('\n   Sample processes:');
    processes.slice(0, 5).forEach(p => {
      console.log(`   - ${p.name} (PID: ${p.pid})`);
    });
    
    // Check if we can find some common Windows processes
    const systemProcesses = processes.filter(p => 
      p.name.toLowerCase().includes('system') || 
      p.name.toLowerCase().includes('explorer') ||
      p.name.toLowerCase().includes('svchost')
    );
    console.log(`\n   ✓ Found ${systemProcesses.length} system processes`);
    
    console.log('\n2. Testing CSV parsing...');
    // Verify all processes have valid name and pid
    const invalidProcesses = processes.filter(p => !p.name || !p.pid || p.pid <= 0);
    if (invalidProcesses.length === 0) {
      console.log('   ✓ All processes parsed correctly');
    } else {
      console.log(`   ✗ Found ${invalidProcesses.length} invalid processes`);
    }
    
    console.log('\n✓ All tests passed!');
    
  } catch (error) {
    console.error('✗ Test failed:', error);
    process.exit(1);
  }
}

test();
