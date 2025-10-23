import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/user.service';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(private usersService: UsersService, private jwtService: JwtService) {}

  async validateUser(username: string, pass: string): Promise<any> {
    const user = await this.usersService.findByUsername(username);
    if (!user) {
      return null;
    }
    const isvalid = await bcrypt.compare(pass, user.password);
    if (isvalid) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  async login(user: { id: number; username: string; role: string }) {
    const payload = { sub: user.id, username: user.username, role: user.role };
    const accessToken = this.jwtService.sign(payload);

    // create refresh token using separate secret so you can revoke access by changing refresh secret
    const refreshToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_REFRESH_TOKEN_SECRET || 'refresh_secret',
      expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d',
    });

    // store refresh token in DB (plain text or hashed)
    // to be better, use hash and maybe transform before storing. Here we'll store plain for simplicity.
    await this.usersService.setRefreshToken(user.id, refreshToken);

    return { accessToken, refreshToken };
  }

  async logout(userId: number): Promise<boolean> {
    await this.usersService.setRefreshToken(userId, null);
    return true;
  }

  async refreshTokens(refreshToken: string) {
    try {
      const decoded: any = this.jwtService.verify(refreshToken, {
        secret: process.env.JWT_REFRESH_TOKEN_SECRET || 'refresh_secret',
      });
      // check token matches
      // we store a refresh token per user (decoded.sub)
      const stored = await this.usersService.findByID(decoded.sub);
      // const stored = await this.usersService.findByID(decoded.sub); // This line is a duplicate and was likely a comment

      // we need to check stored refresh token
      const is = await this.usersService.findRefreshToken(decoded.sub);
      // instead of separate calls, we assume that `matches stored refresh token`
      const found = await this.usersService.findRefreshToken(refreshToken);

      if (!found) throw new UnauthorizedException('Invalid refresh token (not found)');

      const payload = { sub: found.id, username: found.username, role: found.role };
      const newAccessToken = this.jwtService.sign(payload);
      const newRefreshToken = this.jwtService.sign(payload, {
        secret: process.env.JWT_REFRESH_TOKEN_SECRET || 'refresh_secret',
        expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d',
      });

      await this.usersService.setRefreshToken(found.id, newRefreshToken);

      return { accessToken: newAccessToken, refreshToken: newRefreshToken };
    } catch (err) {
      throw new UnauthorizedException('Could not refresh tokens');
    }
  }
}