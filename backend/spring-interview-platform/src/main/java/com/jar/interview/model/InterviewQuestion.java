package com.jar.interview.model;
import jakarta.persistence.*; import lombok.*;
@Entity @Getter @Setter @NoArgsConstructor public class InterviewQuestion { @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id; @ManyToOne(optional=false) private InterviewSession session; @Column(columnDefinition="TEXT") private String question; @Column(columnDefinition="TEXT") private String answer; private Integer score; @Column(columnDefinition="TEXT") private String feedback; private Integer position; }
