package com.autoecole.entity;

import com.autoecole.entity.enums.TypeRole;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "secretaires")
@Getter @Setter
@NoArgsConstructor
public class Secretaire extends Employe {

    @Override
    public TypeRole getRole() {
        return TypeRole.SECRETAIRE;
    }
}
