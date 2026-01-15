import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    CreateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Question } from './question.entity';
import { Option } from './option.entity';

@Entity('question_highlights')
export class QuestionHighlight {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => User, { nullable: true, onDelete: 'CASCADE' })
    user: User; // Null if global/admin highlight

    @ManyToOne(() => Question, { onDelete: 'CASCADE' })
    question: Question;

    @ManyToOne(() => Option, { nullable: true, onDelete: 'CASCADE' })
    option: Option; // Null if highlighting question content

    @Column()
    startIndex: number;

    @Column()
    endIndex: number;

    @Column()
    text: string; // The highlighted text content

    @Column({ default: 'yellow' })
    color: string;

    @CreateDateColumn()
    createdAt: Date;
}
