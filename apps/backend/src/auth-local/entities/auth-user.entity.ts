import { Entity, PrimaryGeneratedColumn, Column, Index, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { RoleCodeEnum } from '../../roles/roles.enum.js';

@Entity('auth_user')
export class AuthUserEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index({ unique: true })
  @Column('text')
  email!: string;

  @Column('text')
  passwordHash!: string;

  @Column('text', { nullable: true })
  name: string | null = null;

  @Column('int', { default: RoleCodeEnum.USER })
  roleCode!: RoleCodeEnum;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamp with time zone' })
  updatedAt!: Date;
}
