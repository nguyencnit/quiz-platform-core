import {
    Column,
    CreateDateColumn,
    Entity,
    ManyToOne,
    OneToMany,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { UserAnswer } from './user-answer.entity';
import { Quiz } from '../../quizzes/entities/quiz.entity';

export enum ExamMode {
    PRACTICE = 'Practice',
    EXAM = 'Exam',
    CUSTOM = 'Custom',
}

export enum ExamStatus {
    IN_PROGRESS = 'In Progress',
    COMPLETED = 'Completed',
    ABANDONED = 'Abandoned',
}

@Entity('exam_sessions')
export class ExamSession {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => User, { onDelete: 'CASCADE' })
    user: User;

    @ManyToOne(() => Quiz, { nullable: true })
    quiz: Quiz; // Link to the Quiz definition if applicable

    @Column({
        type: 'enum',
        enum: ExamMode,
        default: ExamMode.PRACTICE,
    })
    mode: ExamMode;

    @Column({
        type: 'enum',
        enum: ExamStatus,
        default: ExamStatus.IN_PROGRESS,
    })
    status: ExamStatus;

    @Column({ type: 'int', default: 0 })
    score: number;

    @Column({ type: 'int', default: 0 })
    totalQuestions: number;

    @Column({ type: 'int', nullable: true })
    durationMinutes: number; // Snapshot of duration at start time

    @Column({ type: 'int', nullable: true })
    passPercentage: number; // Snapshot of pass criteria

    @Column({ type: 'timestamp', nullable: true })
    startTime: Date;

    @Column({ type: 'timestamp', nullable: true })
    endTime: Date;

    @OneToMany(() => UserAnswer, (userAnswer) => userAnswer.examSession, {
        cascade: true,
    })
    userAnswers: UserAnswer[];

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
