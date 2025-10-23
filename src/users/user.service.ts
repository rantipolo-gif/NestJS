import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import * as mysql from 'mysql2/promise';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(private readonly db: DatabaseService) {}

  private pool = (): mysql.Pool => this.db.getPool();

  async createUser(username: string, password: string, email: string, role = 'user') {
    const saltRounds = 10; // bcrypt salt rounds
    const hash = await bcrypt.hash(password, saltRounds);
    const [result] = await this.pool().execute<mysql.ResultSetHeader>(
      'INSERT INTO users (username, password, role, email) VALUES (?, ?, ?, ?)',
      [username, hash, role,email],
    );
    return { id: result.insertId, username, role, email };
  }

  async findByUsername(username: string) {
    const [rows] = await this.pool().execute<mysql.RowDataPacket[]>(
      'SELECT id, username, password, role, refresh_token FROM users WHERE username = ?',
      [username],
    );
    return rows[0];
  }

  async findByID(id: number) {
    const [rows] = await this.pool().execute<mysql.RowDataPacket[]>(
      'SELECT id, username, role, created_at FROM users WHERE id = ?',
      [id],
    );
    return rows[0];
  }

  async getAll() {
    const [rows] = await this.pool().execute<mysql.RowDataPacket[]>(
      'SELECT id, username, role, created_at FROM users',
      [],
    );
    return rows;
  }

  async updateUser(id: number, partial: { username?: string; password?: string; role?: string }) {
    const fields: string[] = [];
    const values: any[] = [];

    if (partial.username) {
      fields.push('username = ?');
      values.push(partial.username);
    }

    if (partial.password) {
      const hash = await bcrypt.hash(partial.password, 10);
      fields.push('password = ?');
      values.push(hash);
    }

    if (partial.role) {
      fields.push('role = ?');
      values.push(partial.role);
    }

    if (fields.length === 0) return await this.findByID(id);

    values.push(id);
    const set = fields.join(', ');
    const [result] = await this.pool().execute(
      `UPDATE users SET ${set} WHERE id = ?`,
      values,
    );
    
    
    return this.findByID(id);
  }

  async deleteUser(id: number) {
    const [res] = await this.pool().execute<mysql.ResultSetHeader>('DELETE FROM users WHERE id = ?', [id]);
    return res.affectedRows > 0;
  }

  async setRefreshToken(id: number, refreshToken: string | null) {
    await this.pool().execute('UPDATE users SET refresh_token = ? WHERE id = ?', [refreshToken, id]);
  }

  async findRefreshToken(refreshToken: string) {
    const [rows] = await this.pool().execute<mysql.RowDataPacket[]>(
      'SELECT id, username, role FROM users WHERE refresh_token = ?',
      [refreshToken],
    );
    return rows[0];
  }
}