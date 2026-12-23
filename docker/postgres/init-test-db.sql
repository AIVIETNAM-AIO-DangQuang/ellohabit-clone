-- Creates dedicated test database alongside the main development database
SELECT 'CREATE DATABASE hellohabit_test'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'hellohabit_test')\gexec
