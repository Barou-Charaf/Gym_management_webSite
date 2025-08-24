@echo off
echo Creating order management tables...
mysql -u root -p gym_db < create_order_tables.sql
echo Tables created successfully!
pause
