import express from 'express';
import cors from 'cors';
import departmentRouter from './route/department.route';
import positionRouter from './route/position.route';
import { ConnectionString } from './db';

const app = express();

app.use(cors({
  origin: 'http://localhost:4200',
  credentials: true
}));

app.use(express.json());

app.use('/department', departmentRouter);
app.use('/position', positionRouter);
ConnectionString.initialize()
  .then(() => {
    app.listen(3000, () =>
      console.log('Server running on http://localhost:3000')
    );
  })
  .catch((err) =>
    console.error('Data Source initialization failed:', err)
  );
