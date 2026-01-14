import {
    Column,
    CreateDateColumn,
    Entity,
    ManyToOne,
    OneToMany,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import { Option } from './option.entity';
import { Topic } from './topic.entity';

export enum Difficulty {
    EASY = 'Easy',
    MEDIUM = 'Medium',
    HARD = 'Hard',
}

@Entity('questions')
export class Question {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'text' })
    content: string;

    // Giữ lại field cũ để tương thích ngược tạm thời, nhưng nên dùng topicObj
    @Column({ nullable: true })
    topic: string;

    @ManyToOne(() => Topic, (topic) => topic.questions, {
        nullable: true,
        onDelete: 'SET NULL',
    })
    topicObj: Topic;

    @Column({
        type: 'enum',
        enum: Difficulty,
        default: Difficulty.MEDIUM,
    })
    difficulty: Difficulty;

    @Column({ type: 'text', nullable: true })
    explanation: string;

    @Column({ nullable: true })
    source: string;

    @Column({ nullable: true })
    externalId: string;

    @OneToMany(() => Option, (option) => option.question, { cascade: true })
    options: Option[];

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
