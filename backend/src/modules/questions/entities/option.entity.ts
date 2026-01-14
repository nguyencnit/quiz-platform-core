import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Question } from './question.entity';

@Entity('options')
export class Option {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'text' })
    content: string;

    @Column({ default: false })
    isCorrect: boolean;

    @ManyToOne(() => Question, (question) => question.options, {
        onDelete: 'CASCADE',
    })
    question: Question;
}
