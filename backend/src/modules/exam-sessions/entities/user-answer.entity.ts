import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { ExamSession } from './exam-session.entity';
import { Question } from '../../questions/entities/question.entity';
import { Option } from '../../questions/entities/option.entity';

@Entity('user_answers')
export class UserAnswer {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => ExamSession, (session) => session.userAnswers, {
        onDelete: 'CASCADE',
    })
    examSession: ExamSession;

    @ManyToOne(() => Question, { onDelete: 'CASCADE' })
    question: Question;

    @ManyToOne(() => Option, { nullable: true, onDelete: 'SET NULL' })
    selectedOption: Option;

    @Column({ default: false })
    isCorrect: boolean;
}
