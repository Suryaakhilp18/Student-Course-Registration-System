CREATE TABLE IF NOT EXISTS student(roll VARCHAR(20) PRIMARY KEY, full_name VARCHAR(100), verifier VARCHAR(128) NOT NULL);
CREATE TABLE IF NOT EXISTS course(code VARCHAR(24) PRIMARY KEY, title VARCHAR(300), credits INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS faculty(id INTEGER PRIMARY KEY, full_name VARCHAR(200), designation VARCHAR(150), expertise VARCHAR(4000));
CREATE TABLE IF NOT EXISTS registration(
 roll VARCHAR(20) REFERENCES student(roll),
 semester INTEGER NOT NULL CHECK(semester BETWEEN 1 AND 8),
 slot VARCHAR(24) NOT NULL,
 code VARCHAR(24) NOT NULL REFERENCES course(code),
 instructor INTEGER REFERENCES faculty(id),
 period_id INTEGER NOT NULL CHECK(period_id BETWEEN 0 AND 41),
 credits INTEGER NOT NULL,
 PRIMARY KEY(roll,slot),
 CONSTRAINT unique_course UNIQUE(roll,code),
 CONSTRAINT unique_period UNIQUE(roll,semester,period_id)
);
CREATE TABLE IF NOT EXISTS meeting(
 roll VARCHAR(20), slot VARCHAR(24), semester INTEGER NOT NULL,
 period_id INTEGER NOT NULL CHECK(period_id BETWEEN 0 AND 41),
 FOREIGN KEY(roll,slot) REFERENCES registration(roll,slot) ON DELETE CASCADE,
 CONSTRAINT unique_meeting UNIQUE(roll,semester,period_id)
);

