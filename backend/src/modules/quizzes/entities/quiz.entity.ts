import {
    Column,
    CreateDateColumn,
    Entity,
    ManyToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import { Topic } from '../../questions/entities/topic.entity';

@Entity('quizzes')
export class Quiz {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    title: string;

    @Column({ nullable: true })
    description: string;

    @Column({ default: 60 })
    durationMinutes: number; // Thời gian thi (phút)

    @Column({ default: 10 })
    questionCount: number; // Số lượng câu hỏi

    @Column({ default: 70 })
    passPercentage: number; // Phần trăm điểm để pass (VD: 70%)

    // Liên kết với Topic để lấy câu hỏi từ topic này (có thể mở rộng thành ManyToMany nếu 1 quiz lấy từ nhiều topic)
    @ManyToOne(() => Topic, { nullable: true })
    topic: Topic;

    @Column({ default: true })
    isActive: boolean;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
