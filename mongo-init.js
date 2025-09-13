// MongoDB initialization script for Docker
db = db.getSiblingDB('bugtracker');

// Create the bug tracker user
db.createUser({
  user: 'buguser',
  pwd: 'bugpass',
  roles: [
    {
      role: 'readWrite',
      db: 'bugtracker'
    }
  ]
});

print('Bug tracker database user created successfully');