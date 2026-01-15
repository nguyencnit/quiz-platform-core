import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    CreateDateColumn,
    UpdateDateColumn,
    Unique,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Question } from '../../questions/entities/question.entity';

@Entity('learning_progress')
@Unique(['user', 'question']) // Ensure one record per user-question pair
export class LearningProgress {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => User, { onDelete: 'CASCADE' })
    user: User;

    @ManyToOne(() => Question, { onDelete: 'CASCADE' })
    question: Question;

    @Column({ default: 0 })
    streak: number; // Consecutive correct answers

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    nextReviewDate: Date;

    @Column({ default: false })
    isMastered: boolean; // Optional: Mark as mastered after N streaks

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
