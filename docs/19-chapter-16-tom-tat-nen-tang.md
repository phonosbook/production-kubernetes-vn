---
title: "CHAPTER 16 Tóm tắt nền tảng"
---

# CHAPTER 16 Tóm tắt nền tảng

Nhiều lần chúng tôi đã thấy các tổ chức áp dụng *xây dựng nó và họ sẽ áp dụng* cách tiếp cận để thiết kế và xây dựng nền tảng Kubernetes. Tuy nhiên, triết lý này thường tiềm ẩn nhiều rủi ro vì nó thường không đáp ứng được các yêu cầu chính của nhiều nhóm (ví dụ: phát triển, bảo mật thông tin, kết nối mạng, v.v.) sẽ tương tác với nền tảng, dẫn đến phải làm lại và phải nỗ lực thêm.  Điều quan trọng là phải đưa các nhóm khác tham gia vào cuộc hành trình và đảm bảo rằng nền tảng được xây dựng phù hợp với mục đích.

Trong chương này, chúng tôi sẽ đề cập đến một số góc độ mà bạn nên cân nhắc khi thiết kế trải nghiệm triển khai và sử dụng cho các nhóm khác (cụ thể là các nhà phát triển) trên nền tảng Kubernetes của bạn. Trước tiên, chúng ta sẽ xem xét một số khía cạnh triết học hơn và đặt câu hỏi: Các nhà phát triển nên biết bao nhiêu về Kubernetes? Sau đó, chúng ta sẽ chuyển sang thảo luận về cách chúng ta có thể xây dựng một lộ trình suôn sẻ để các nhà phát triển bắt đầu triển khai lên Kubernetes và tự triển khai các cụm.  Cuối cùng, chúng ta sẽ xem lại phổ phức tạp mà chúng ta đã đề cập trong Chương 1 và xem xét một số mức độ trừu tượng mà chúng ta có thể áp dụng.  Mục tiêu của chúng tôi là đạt được sự cân bằng tốt giữa độ phức tạp và tính linh hoạt khi cung cấp nền tảng Kubernetes cho các nhóm phát triển có mức độ hiểu biết khác nhau và mong muốn tương tác với việc triển khai cơ bản.

Nhiều lĩnh vực trong chương này được đề cập ở những phần khác trong cuốn sách mà chúng tôi sẽ gọi tên khi thích hợp.  Ở đây chúng tôi mong muốn đề cập đến các khía cạnh từ quan điểm cụ thể là tăng cường hợp tác nhóm và xây dựng một nền tảng phục vụ nhu cầu của mọi người trong tổ chức.  Mặc dù nhìn bề ngoài thì đây có vẻ là một chủ đề nhẹ nhàng, nhưng các vấn đề được thảo luận bên trong thường là một trong những trở ngại khó khăn nhất mà nhiều công ty phải vượt qua và có thể tạo nên hoặc phá vỡ việc áp dụng thành công nền tảng ứng dụng dựa trên Kubernetes.

## Hiển thị nền tảng

Chúng ta đã nói nhiều lần trong cuốn sách này về nhu cầu đánh giá các yêu cầu cá nhân của bạn và đặt câu hỏi trong các lĩnh vực khác nhau khi thiết kế và triển khai nền tảng Kubernetes. Một câu hỏi chính sẽ đưa ra nhiều lựa chọn là quyết định mức độ tiếp xúc mà bạn muốn nhóm phát triển có với các tài nguyên và hệ thống Kubernetes cơ bản. Có một số yếu tố sẽ ảnh hưởng đến quyết định này.

Kubernetes là một công nghệ tương đối mới.  Trong một số trường hợp, động lực áp dụng Kubernetes sẽ đến từ phía cơ sở hạ tầng, để đơn giản hóa việc sử dụng và hiệu quả cơ sở hạ tầng hoặc tiêu chuẩn hóa khối lượng công việc. Trong các trường hợp khác, động lực có thể đến từ các nhóm phát triển muốn triển khai một công nghệ mới mà họ cảm thấy có thể đáp ứng và đẩy nhanh quá trình phát triển cũng như triển khai các ứng dụng gốc trên nền tảng đám mây.  Dù động lực đến từ đâu, các nhóm khác sẽ cảm nhận được tác động, cho dù đó là việc thích ứng với mô hình mới, học các công cụ mới hay chỉ là sự thay đổi trong trải nghiệm người dùng khi tương tác với nền tảng mới. Trong một số tổ chức, có yêu cầu mạnh mẽ rằng các nhóm phát triển không được tiếp xúc với nền tảng cơ bản. Động lực cho điều này là niềm tin rằng các nhà phát triển nên tập trung vào việc mang lại giá trị kinh doanh và không bị phân tâm bởi các chi tiết triển khai của nền tảng đang được phát triển.  Cách tiếp cận này có một số giá trị, nhưng theo kinh nghiệm của chúng tôi, không phải lúc nào chúng tôi cũng hoàn toàn đồng ý với nó. Ví dụ: các nhà phát triển cần có ít nhất *một ít* hiểu biết về nền tảng cơ sở để phát triển hiệu quả các ứng dụng hướng tới nền tảng đó.  Điều này không có nghĩa là tăng cường khả năng kết hợp giữa ứng dụng và nền tảng mà chỉ đơn thuần là hiểu cách tối đa hóa khả năng của nền tảng.  Chương 14 trình bày chi tiết hơn về mối quan hệ giữa ứng dụng và nền tảng này.

Để phương pháp  *không tiếp xúc với nhà phát triển* thành công, nhóm nền tảng phải có đủ năng lực. Thứ nhất là vì họ sẽ tự chịu trách nhiệm duy trì và hỗ trợ môi trường, thứ hai, nhóm đó cũng sẽ chịu trách nhiệm xây dựng các phần tóm tắt cần thiết cần thiết để các nhà phát triển tương tác liền mạch với nền tảng. Điểm này rất quan trọng, vì ngay cả khi các nhà phát triển không tiếp xúc trực tiếp với Kubernetes, họ vẫn sẽ cần các cách phân tích hiệu suất ứng dụng, các vấn đề gỡ lỗi và khắc phục sự cố. Nếu việc cấp cho các nhà phát triển `kubectl` quyền truy cập vào một cụm làm lộ ra quá nhiều chi tiết cơ bản thì cần phải có một lớp trung gian cho phép các nhà phát triển  *sở hữu* ứng dụng vào sản xuất đồng thời không làm họ choáng ngợp với các chi tiết triển khai.  Trong Chương 9, chúng tôi đề cập đến nhiều cách chính để cung cấp các công cụ gỡ lỗi cho nhóm phát triển một cách hiệu quả.

Ở một số tổ chức, việc đơn giản hóa trải nghiệm khắc phục sự cố có thể là không đủ. Việc triển khai ứng dụng lên Kubernetes cũng có thể phức tạp, có thể cần nhiều thành phần.  Có thể một ứng dụng cần một

StatefulSet, PersistentVolumeClaim, Service và ConfigMap sẽ được triển khai thành công. Khi việc đưa ra những khái niệm này cho các nhà phát triển là điều không mong muốn, các nhóm nền tảng có thể tiến thêm một bước nữa và tạo ra những khái niệm trừu tượng trong lĩnh vực này.  Điều này có thể đạt được thông qua các quy trình tự phục vụ hoặc xây dựng các tài nguyên tùy chỉnh (điều này được đề cập trong Chương 11) để đóng gói các phần cần thiết một cách đơn giản hơn.  Chúng tôi sẽ đề cập đến cả hai cách tiếp cận này ở phần sau của chương này. Một yếu tố hạn chế khi quyết định mức độ hiển thị của nền tảng là kỹ năng và kinh nghiệm của các nhóm tạo ra phần tóm tắt.  Ví dụ: các nhóm nền tảng sẽ cần phải có một số kỹ năng phát triển và kiến thức về các phương pháp hay nhất về API Kubernetes nếu họ muốn đi theo lộ trình tài nguyên tùy chỉnh. Nếu không, bạn có thể bị hạn chế về những nội dung trừu tượng mà bạn có thể xây dựng và do đó, bạn phải cung cấp nhiều nội dung bên trong nền tảng hơn cho các nhóm phát triển.

Trong phần tiếp theo, chúng ta sẽ xem xét một số cách mà chúng tôi thấy các nhóm cung cấp mô hình tự phục vụ cho nhà phát triển (và những người dùng cuối khác) để hợp lý hóa và tiêu chuẩn hóa việc triển khai cả cụm và ứng dụng.

## Giới thiệu tự phục vụ

Ngay từ đầu trong hành trình Kubernetes của tổ chức, có khả năng các nhóm nền tảng sẽ chịu trách nhiệm cung cấp và cấu hình các cụm cho tất cả các nhóm cần chúng. Họ có lẽ cũng sẽ chịu trách nhiệm ít nhất là hỗ trợ triển khai các ứng dụng cho các cụm đó.  Tùy thuộc vào mô hình thuê được áp dụng (đọc thêm về thuê khối lượng công việc ở Chương 12), sẽ có các yêu cầu khác nhau trong quá trình thiết lập này. Trong mô hình một bên thuê, việc cung cấp và cấu hình cụm có thể đơn giản hơn, với một tập hợp các quyền chung, dịch vụ cốt lõi (ghi nhật ký, giám sát, xâm nhập, v.v.) và thiết lập quyền truy cập (ví dụ: Đăng nhập một lần). Tuy nhiên, trong cụm nhiều đối tượng thuê, chúng tôi có thể cần tạo nhiều thành phần bổ sung (ví dụ: Không gian tên, Chính sách mạng, Hạn ngạch, v.v.) cho mỗi nhóm và ứng dụng được tích hợp.

Tuy nhiên, khi tổ chức bắt đầu mở rộng quy mô, việc cung cấp và đặt cấu hình thủ công sẽ không bền vững.  Nó đại diện cho công việc lặp đi lặp lại của nhóm nền tảng và chặn các nhóm phát triển chờ đợi các nhiệm vụ thủ công hoàn thành. Khi đã đạt đến mức trưởng thành cơ bản, chúng tôi thường thấy các nhóm bắt đầu cung cấp một số loại dịch vụ tự phục vụ cho người dùng nội bộ của họ. Một cách hiệu quả để cung cấp điều này là thông qua một công cụ hoặc quy trình CI/CD hiện có như Jenkins hoặc GitLab. Cả hai công cụ đều cho phép dễ dàng tạo các quy trình và cung cấp khả năng cho các đầu vào tùy chỉnh bổ sung tại thời điểm thực hiện.

Sự hoàn thiện của các công cụ như `kubeadm` và API cụm giúp cho việc tự động hóa việc tạo cụm tương đối đơn giản và nhất quán.  Các nhóm có thể hiển thị các tham số có thể điều chỉnh, chẳng hạn như tên cụm và kích thước, đồng thời quy trình có thể gọi

**Self-Service Onboarding** **|** **451** những công cụ đó để cung cấp cho các cụm các giá trị mặc định hợp lý trước khi xuất thông tin xác thực phù hợp hoặc quyền truy cập vào nhóm yêu cầu. Giống như nhiều thứ khác, quá trình tự động hóa này có thể phức tạp tùy theo mức độ bạn chọn thực hiện. Chúng tôi đã thấy các quy trình tự động tạo bộ cân bằng tải và DNS dựa trên thông tin LDAP của người dùng yêu cầu, bao gồm cả việc tự động gắn thẻ cơ sở hạ tầng cơ bản với các trung tâm chi phí có liên quan. Kích thước có thể được mở cho người dùng nhưng bị giới hạn ở một số phạm vi nhất định tùy thuộc vào nhóm, môi trường hoặc dự án.  Chúng tôi thậm chí có thể chọn cung cấp trên đám mây riêng tư hoặc công cộng tùy thuộc vào phân loại hoặc hồ sơ bảo mật của ứng dụng. Có rất nhiều khả năng để các nhóm nền tảng tạo ra một quy trình cung cấp tự động linh hoạt nhưng mạnh mẽ cho các nhóm phát triển.

Đối với các kịch bản có nhiều đối tượng thuê, chúng tôi sẽ không tạo các cụm mà thay vào đó là tạo Không gian tên và tất cả các đối tượng liên quan cho phép chúng tôi cung cấp môi trường cách ly mềm cho ứng dụng mới. Một lần nữa, chúng ta có thể sử dụng cách tiếp cận quy trình tương tự, nhưng lần này cho phép các nhóm phát triển chọn cụm (hoặc các cụm) nơi ứng dụng của họ sẽ được triển khai. Ở cấp độ cơ bản, chúng tôi sẽ muốn tạo ra những điều sau:

*Không gian tên* Để ứng dụng nằm trong đó và cung cấp sự cách ly hợp lý cho các thành phần khác của chúng tôi xây dựng trên đó.

*RBAC* Để đảm bảo rằng chỉ những nhóm được ủy quyền phù hợp mới có thể truy cập tài nguyên trong Không gian tên của ứng dụng của riêng họ.

*Chính sách mạng* Để đảm bảo rằng ứng dụng chỉ được phép giao tiếp với chính nó hoặc các dịch vụ cụm chia sẻ khác chứ  *không* các ứng dụng khác trên cùng cụm (nếu được yêu cầu).

*Hạn ngạch* Để hạn chế lượng tài nguyên mà một Không gian tên hoặc ứng dụng có thể tiêu thụ trong cụm, giảm khả năng phát sinh tình huống *hàng xóm ồn ào*.

*Giới hạn phạm vi* Để đặt các giá trị mặc định hợp lý cho các đối tượng cụ thể được tạo trong Không gian tên.

*Chính sách bảo mật nhóm* Để đảm bảo khối lượng công việc tuân thủ các cài đặt bảo mật mặc định hợp lý, chẳng hạn như không chạy với tư cách người dùng root.

Không phải tất cả những điều này đều bắt buộc hoặc cần thiết trong mọi tình huống, mặc dù khi kết hợp lại, chúng cho phép quản trị viên cụm và nhóm nền tảng tạo ra trải nghiệm triển khai và môi trường triển khai liền mạch cho các nhóm phát triển mới mà không cần can thiệp thủ công.

Khi các tổ chức trưởng thành trong cách sử dụng và kiến thức về Kubernetes, các quy trình này có thể được triển khai theo cách riêng của Kubernetes bằng cách sử dụng các toán tử.  Ví dụ: chúng ta có thể định nghĩa tài nguyên `Team` theo cấu trúc sau:

```
apiVersion: examples.namespace-operator.io/v1
kind: Team
metadata:
  name: team-a
spec:
  owner: Alice
  resourceQuotas:
    pods: "50"
    storage: "300Gi"
```

Trong ví dụ này, chúng tôi có thể xác định một `Team` cụ thể mà chúng tôi muốn đưa vào cùng với chủ sở hữu (người dùng) và một số hạn mức tài nguyên. Bộ điều khiển của chúng tôi nằm trong cụm sẽ chịu trách nhiệm đọc đối tượng này và tạo Không gian tên, tài nguyên RBAC cũng như hạn ngạch có liên quan và liên kết chúng lại với nhau.  Cách tiếp cận này có thể mạnh mẽ vì nó cho phép chúng tôi liên kết chặt chẽ với API Kubernetes và đưa ra cách quản lý và điều hòa tài nguyên nguyên bản. Ví dụ: nếu một vai trò vô tình bị xóa hoặc hạn ngạch bị sửa đổi, bộ điều khiển sẽ có thể tự động khắc phục tình huống này. Các loại tài nguyên cấp cao hơn này (như `Team` hoặc `Applica` `tion`) cũng có thể rất tốt cho việc khởi động một cụm, nhưng chỉ cần thêm một số đối tượng nhóm và bộ điều khiển, chúng ta có thể tự động hóa tất cả cấu hình có liên quan sẵn sàng để sử dụng.

Chúng tôi chắc chắn có thể đào sâu hơn vào hố thỏ này để tạo ra một thiết lập tự động hóa phức tạp.  Ví dụ: hãy nghĩ về một số công cụ có khả năng quan sát có thể cần được định cấu hình cho các ứng dụng mới.  Có lẽ chúng ta có thể yêu cầu bộ điều khiển nhóm của mình tạo và gửi bảng thông tin tùy chỉnh cho một nhóm hoặc ứng dụng mới và yêu cầu Grafana tự động tải lại chúng.  Chúng tôi có thể tự động thêm các mục tiêu cảnh báo mới vào Alertmanager cho các nhóm hoặc Không gian tên mới. Chúng tôi có thể tạo ra chức năng rất mạnh mẽ đằng sau những phần tóm tắt triển khai đơn giản hơn, thân thiện hơn với người dùng này. **Phổ trừu tượng** Trong Chương 1, chúng tôi đã giới thiệu ý tưởng về *phổ trừu tượng*. Trong Hình 16-1, chúng tôi đã mở rộng khái niệm ban đầu đó và bổ sung thêm một số mức độ trừu tượng cụ thể dọc theo quang phổ.

Trong các phần trước, chúng ta đã nói về một số quyết định mang tính triết lý và những ràng buộc về tổ chức có thể ảnh hưởng đến vị trí mà bạn có thể đạt được trong phạm vi này. Trong phần này, chúng ta sẽ đi qua phạm vi chi tiết hơn từ trái (không có phần trừu tượng) sang phải (nền tảng trừu tượng hoàn toàn) và thảo luận về một số tùy chọn và sự cân bằng khi chúng ta tiếp tục.

![Hình](/img/p476-117.jpg)

*Hình 16-1. Phổ trừu tượng.*

## Công cụ dòng lệnh

Bằng cách hiển thị API Kubernetes thông qua công cụ dòng lệnh gốc, chúng tôi đang ở phía bên trái của quang phổ không có sự trừu tượng hóa tại chỗ.  Trong một số tổ chức, `kubectl` sẽ là điểm truy cập chính vào Kubernetes dành cho các nhà phát triển. Điều này có thể là do những hạn chế (thiếu sự hỗ trợ sẵn có từ các nhóm nền tảng) hoặc do sự lựa chọn (sự quen thuộc và mong muốn làm việc trực tiếp trên Kubernetes từ các nhà phát triển). Có thể vẫn có một số biện pháp tự động hóa hoặc rào chắn trên cụm, nhưng các nhà phát triển sẽ tương tác với nó bằng công cụ gốc.

Có một số nhược điểm đối với phương pháp này (ngay cả khi nhóm phát triển của bạn  hơi quen thuộc với Kubernetes):

- Chi phí thủ công của việc phải thiết lập và định cấu hình các phương thức xác thực cho nhiều cụm có thể rất phức tạp. Điều này bao gồm việc chuyển đổi bối cảnh giữa nhiều cụm và đảm bảo rằng các cá nhân luôn nhắm mục tiêu vào cụm dự định.
- Định dạng đầu ra của lệnh `kubectl` có thể phức tạp khi xem và làm việc. Theo mặc định, chúng tôi được cung cấp đầu ra dạng bảng, nhưng điều này có thể được sắp xếp thành các định dạng khác nhau và chuyển sang công cụ bên ngoài như `jq` để hiển thị thông tin chính xác hơn.  Tuy nhiên, điều này đòi hỏi nhà phát triển phải biết về các tùy chọn của `kubectl` và cách sử dụng chúng (ngoài công cụ bên ngoài).
- Raw `kubectl` mở ra tất cả các chỉnh sửa và nút bấm của Kubernetes cho người dùng mà không cần trừu tượng/dàn xếp. Vì vậy, chúng tôi cần đảm bảo không chỉ có các quy tắc RBAC thích hợp để hạn chế truy cập trái phép mà còn có một lớp kiểm soát tiếp nhận kiểm tra tất cả các yêu cầu đến máy chủ API.

Nhiều công cụ khác nhau có thể nâng cao trải nghiệm này. Có nhiều plugin `kubectl` có thể cung cấp trải nghiệm người dùng tốt hơn trong shell cục bộ, chẳng hạn như `kubens` và `kubectx`, tương ứng mang lại khả năng sử dụng và khả năng hiển thị tốt hơn trong Không gian tên và ngữ cảnh. Có các plugin sẽ tổng hợp nhật ký từ nhiều Pod hoặc cung cấp giao diện người dùng cuối cho tình trạng ứng dụng. Tuy không phải là công cụ tiên tiến nhưng chúng có thể loại bỏ nỗi đau thông thường điểm và loại bỏ sự cần thiết của các nhà phát triển để biết sự phức tạp của một số chi tiết triển khai cơ bản.  Các công cụ bổ sung này là những công cụ trợ giúp hữu ích, nhưng chúng tôi vẫn hiển thị trực tiếp API Kubernetes mà hầu như không có bất kỳ sự trừu tượng nào ở trên cùng. Ngoài ra còn có các plugin liên kết với các hệ thống xác thực bên ngoài để hợp lý hóa luồng xác thực nhằm loại bỏ sự phức tạp của kubeconfigs, chứng chỉ, mã thông báo, v.v., đối với người dùng.  Đây là lĩnh vực mà chúng tôi thường thấy sự gia tăng của công cụ vanilla, vì việc cho phép các nhà phát triển có quyền truy cập an toàn vào nhiều cụm (đặc biệt là những cụm có thể đến và đi một cách linh hoạt) có thể là một thách thức. Trong các môi trường không quan trọng, quyền truy cập có thể dựa trên các cặp khóa (phải được tạo, quản lý và phân phối), trong khi ở các môi trường ổn định hơn, quyền truy cập có thể được liên kết với hệ thống Đăng nhập một lần. Chúng tôi đã phát triển các tiện ích dòng lệnh cho một số khách hàng để lấy thông tin xác thực từ sổ đăng ký cụm trung tâm dựa trên thông tin xác thực đăng nhập của người dùng cục bộ.

Ngoài ra, bạn có thể quyết định đi theo con đường của Airbnb. Trong buổi nói chuyện QCon gần đây, Melanie Cebula đã chia sẻ cách tiếp cận của Airbnb trong việc xây dựng các bộ công cụ nâng cao hơn ở cả dạng tệp nhị phân độc lập và phần bổ trợ `kubectl` để tương tác với các cụm của nó, kết nối với việc xây dựng hình ảnh, triển khai, v.v. Có một lớp công cụ bổ sung cho phép các nhà phát triển giao diện đồ họa tương tác với cụm.  Các lựa chọn phổ biến gần đây ở đây là Octant và Lens.  Thay vì nằm trong cụm như bảng thông tin Kubernetes, các công cụ này chạy cục bộ trên máy trạm và sử dụng `kubeconfig` để truy cập vào cụm. Những công cụ này có thể là một bước khởi đầu tuyệt vời cho các nhà phát triển mới sử dụng nền tảng muốn xem hình ảnh trực quan của cụm và ứng dụng của họ. Nâng cao trải nghiệm phía máy khách là bước đầu tiên mà các tổ chức có thể thực hiện để đơn giản hóa các tương tác của nhà phát triển với Kubernetes.

### Trừu tượng hóa thông qua khuôn mẫu

Việc triển khai một ứng dụng duy nhất lên Kubernetes có thể yêu cầu tạo nhiều đối tượng Kubernetes.  Ví dụ: một ứng dụng WordPress  *đơn giản* có thể cần những thứ sau:

*Dviệc làm* Để mô tả hình ảnh, lệnh và thuộc tính của phiên bản Wordpress.

*Bộ trạng thái* Để triển khai MySQL làm kho dữ liệu cho Wordpress.

*Dịch vụ* Để cung cấp khả năng khám phá và cân bằng tải cho cả WordPress và MySQL.

*PVC* Để tự động tạo Khối lượng cho dữ liệu Wordpress.

*Bản đồ cấu hình* Để giữ cấu hình cho cả Wordpress và MySQL.

*Bí mật* Để giữ thông tin đăng nhập quản trị viên cho cả WordPress và MySQL.

Trong danh sách này, chúng tôi có gần 10 đối tượng khác nhau để hỗ trợ một ứng dụng cực kỳ nhỏ. Không chỉ vậy, còn có những sắc thái và kiến thức chuyên môn cần thiết để cấu hình chúng. Ví dụ: khi sử dụng StatefulSet, chúng ta cần tạo một Dịch vụ *không đầu* đặc biệt để đặt trước nó. Chúng tôi muốn các nhà phát triển của mình có thể triển khai ứng dụng của họ vào cụm *mà không* cần phải biết cách tự tạo và định cấu hình tất cả các loại đối tượng Kubernetes khác nhau này.

Một trong những cách chúng tôi có thể giảm bớt trải nghiệm người dùng khi triển khai các ứng dụng này là chỉ hiển thị một tập hợp nhỏ đầu vào và tạo phần còn lại của bản soạn sẵn ở hậu trường.  Cách tiếp cận này không yêu cầu nhà phát triển phải biết về tất cả các trường trong tất cả các đối tượng, nhưng nó vẫn hiển thị một số đối tượng cơ bản và sử dụng các công cụ nâng cấp từ kubectl thuần túy. Các công cụ đã trưởng thành trong lĩnh vực này là các công cụ tạo khuôn mẫu như Helm và Kustomize.

**Đội mũ** Helm đã trở thành một công cụ phổ biến trong hệ sinh thái Kubernetes trong vài năm qua. Chúng tôi nhận thấy rằng nó có nhiều khả năng hơn là chỉ tạo khuôn mẫu, nhưng theo kinh nghiệm của chúng tôi, chúng tôi nhận thấy trường hợp sử dụng tạo khuôn mẫu (tiếp theo là chỉnh sửa và áp dụng các bảng kê khai) hấp dẫn hơn so với một số tính năng quản lý vòng đời của nó. Sau đây là đoạn trích từ biểu đồ WordPress Helm (gói mô tả một ứng dụng) mô tả một Dịch vụ:

```
ports:
  - name: http
    port: {{ .Values.service.port }}
    targetPort: http
```

Mẫu này không được hiển thị trực tiếp cho các nhà phát triển nhưng là mẫu sẽ sử dụng giá trị được chèn hoặc xác định từ nơi khác. Trong trường hợp của Helm, điều này có thể được truyền qua dòng lệnh hoặc phổ biến hơn là thông qua tệp giá trị:

```
## Kubernetes configuration
## For minikube, set this to NodePort, elsewhere use LoadBalancer or ClusterIP
##
service:
  type: LoadBalancer
  ## HTTP Port
  ##
  port: 80
```

Biểu đồ chứa tệp  *Values.yaml* mặc định với các cài đặt hợp lý nhưng nhà phát triển có thể cung cấp phần ghi đè để họ chỉ sửa đổi các cài đặt mà họ cần. Điều này cho phép tùy chỉnh mạnh mẽ thông qua việc tạo khuôn mẫu mà không cần kiến thức chuyên sâu. Thay vì chỉ tạo các giá trị tạo khuôn mẫu đơn thuần, Helm còn chứa chức năng cho các hoạt động logic cơ bản, cho phép một chỉnh sửa duy nhất trong tệp giá trị để tạo hoặc sửa đổi các phần lớn trong các mẫu cơ bản.

Chẳng hạn, trong tệp giá trị mẫu vừa hiển thị, có một khai báo `type: Loadbalancer`. Điều này được đưa trực tiếp vào mẫu ở một số nơi, nhưng nó cũng chịu trách nhiệm kích hoạt việc tạo khuôn mẫu phức tạp hơn thông qua việc sử dụng các điều kiện và hàm dựng sẵn, như minh họa trong đoạn mã sau:

```
spec:
  type: {{ .Values.service.type }}
  {{- if (or (eq .Values.service.type "LoadBalancer")
    (eq .Values.service.type "NodePort")) }}
  externalTrafficPolicy: {{ .Values.service.externalTrafficPolicy | quote }}
  {{- end }}
  {{- if (and (eq .Values.service.type "LoadBalancer")
    .Values.service.loadBalancerSourceRanges) }}
  loadBalancerSourceRanges:
  {{- with .Values.service.loadBalancerSourceRanges }}
{{ toYaml . | indent 4 }}
  {{- end }}
  {{- end }}
```

Logic nội tuyến này có thể trông phức tạp và chắc chắn có những lời gièm pha.  Tuy nhiên, sự phức tạp thuộc về *người tạo* của biểu đồ chứ không phải do nhóm phát triển người dùng cuối.  Việc xây dựng các cấu trúc YAML phức tạp trong mẫu được khóa từ một khóa `type` duy nhất trong tệp giá trị, đây là giao diện để nhà phát triển sửa đổi cấu hình. Tệp giá trị có thể được chỉ định trong thời gian chạy để có thể sử dụng các tệp khác nhau (với các cấu hình khác nhau) cho các cụm, nhóm hoặc môi trường khác nhau.

Việc triển khai Helm để định cấu hình và triển khai cả ứng dụng nội bộ và bên thứ ba có thể là bước đầu tiên hiệu quả để loại bỏ một số nền tảng cơ bản khỏi các nhà phát triển và cho phép họ chỉ tập trung chặt chẽ hơn vào các tùy chọn họ cần. Tuy nhiên, vẫn còn một số nhược điểm. Giao diện (*Values.yaml*) vẫn là YAML và có thể mang lại trải nghiệm không thân thiện cho người dùng nếu nhà phát triển cần khám phá các mẫu để hiểu tác động của thay đổi (mặc dù tài liệu tốt có thể giảm thiểu điều này).

Đối với những người muốn tiến thêm một bước, chúng tôi đã thấy các công cụ được phát triển sẽ trừu tượng hóa các mục có thể điều chỉnh này thành giao diện người dùng. Điều này cho phép một cách tiếp cận tự nhiên hơn nhưng trải nghiệm người dùng có thể được tùy chỉnh tùy thuộc vào yêu cầu của khán giả. Ví dụ: quy trình làm việc có thể được tích hợp vào một công cụ triển khai hiện có (như Jenkins) hoặc một loại dịch vụ bán vé, nhưng đầu ra cơ bản vẫn có thể là

Các bảng kê khai Kubernetes sau đó được áp dụng cho một cụm. Mặc dù mạnh mẽ nhưng những mô hình này có thể trở nên phức tạp để duy trì và phần trừu tượng cuối cùng có thể bị rò rỉ tới người dùng.

Một điều thú vị về mô hình mới xuất hiện gần đây là K8s Trình khởi tạo của Ambassador Labs.  Khi sử dụng quy trình làm việc trên giao diện người dùng dựa trên trình duyệt, người dùng sẽ được hỏi nhiều câu hỏi về loại dịch vụ họ muốn triển khai và nền tảng mục tiêu. Sau đó, trang web sẽ xuất ra một gói có thể tải xuống để người dùng áp dụng cho cụm với tất cả các tùy chỉnh được áp dụng.

Tất cả các phương pháp tạo khuôn mẫu đều có nhiều điểm mạnh và điểm yếu giống nhau. Chúng tôi vẫn đang xử lý các đối tượng gốc Kubernetes được áp dụng cho cụm.  Ví dụ: khi xuất các tệp Helm với các giá trị đã hoàn thành, chúng tôi vẫn tiếp xúc với Dịch vụ, StatefulSets, v.v. Đây không phải là sự trừu tượng hóa hoàn toàn của nền tảng, vì vậy các nhà phát triển vẫn phải có *một số mức độ* kiến thức cơ bản. Tuy nhiên, mặt khác, đó cũng là một *ưu điểm* của phương pháp này (với Helm hoặc cách tiếp cận trừu tượng hơn từ K8s Trình khởi tạo). Nếu biểu đồ Helm ngược dòng hoặc Công cụ khởi tạo không xuất ra chính xác những gì chúng tôi cần, chúng tôi vẫn có toàn quyền linh hoạt để sửa đổi kết quả trước khi áp dụng cho cụm.

### Tùy chỉnh

Kustomize là một công cụ linh hoạt có thể được sử dụng độc lập hoặc là một phần của `kubectl` để áp dụng các thao tác bổ sung, xóa và sửa đổi tùy ý cho các trường trong bất kỳ đối tượng Kubernetes YAML nào. Nó không phải là một công cụ tạo khuôn mẫu nhưng rất hữu ích khi được tận dụng trên một tập hợp các bảng kê khai đã được Helm tạo khuôn mẫu như một phương pháp sửa đổi các trường mà Helm không hiển thị. Vì những lý do đã thảo luận trước đây, chúng tôi đã coi Helm là một công cụ tạo khuôn mẫu được đưa vào một thứ như Kustomize để có các tùy chỉnh bổ sung như một tính năng trừu tượng hóa rất mạnh mẽ cũng cho phép hoàn toàn linh hoạt. Cách tiếp cận này nằm ở đâu đó ở giữa quang phổ và thường là điểm hấp dẫn đối với các tổ chức.  Trong phần tiếp theo, chúng ta sẽ di chuyển xa hơn về bên phải trên phổ trừu tượng và xem cách chúng ta có thể bắt đầu đóng gói các đối tượng cơ bản bằng các tài nguyên tùy chỉnh được thiết kế riêng cho từng tổ chức/trường hợp sử dụng.

### Tóm tắt nguyên thủy Kubernetes

Như chúng tôi đã nói nhiều lần trong cuốn sách này, Kubernetes cung cấp một tập hợp các đối tượng nguyên thủy và các mẫu API.  Kết hợp những điều này cho phép chúng tôi xây dựng các tài nguyên tùy chỉnh và trừu tượng ở cấp độ cao hơn để nắm bắt các loại và ý tưởng chưa được tích hợp sẵn. Vào cuối năm 2019, công ty truyền thông xã hội Pinterest đã xuất bản một bài đăng blog thú vị mô tả cách họ tạo CRD (và các bộ điều khiển liên quan) để mô hình hóa khối lượng công việc nội bộ của mình như một cách trừu tượng hóa các khối xây dựng gốc Kubernetes khỏi các nhóm phát triển của nó. Pinterest tóm tắt lý do căn bản của phương pháp này như sau:

Mặt khác, mô hình khối lượng công việc gốc của Kubernetes, chẳng hạn như triển khai, công việc và daemon, không đủ để mô hình hóa khối lượng công việc của chúng ta. Các vấn đề về khả năng sử dụng là những trở ngại lớn trên con đường áp dụng Kubernetes. Ví dụ: chúng tôi đã nghe các nhà phát triển dịch vụ phàn nàn về việc Ingress bị thiếu hoặc định cấu hình sai làm rối loạn điểm cuối của họ.  Chúng tôi cũng đã thấy những người dùng công việc hàng loạt sử dụng các công cụ mẫu để tạo ra hàng trăm bản sao của cùng một đặc tả công việc và kết thúc bằng một cơn ác mộng khi gỡ lỗi.

—Lida Li, June Liu, Rodrigo Menezes, Suli Xu, Harry Zhang, và Roberto Rodri-guez Alcala; “Xây dựng nền tảng Kubernetes tại Pinterest”

Trong đoạn mã sau, `PinterestService` là một ví dụ về tài nguyên nội bộ tùy chỉnh của Pinterest. Đối tượng 25 dòng tạo nhiều đối tượng gốc Kubernetes tương đương với hơn 350 dòng nếu được tạo trực tiếp:

```
apiVersion: pinterest.com/v1
kind: PinterestService
metadata:
  name: exampleservice
  project: exampleproject
  namespace: default
spec:
  iamrole: role1
  loadbalancer:
    port: 8080
  replicas: 3
  sidecarconfig:
    sidecar1:
      deps:
      - example.dep
    sidecar2:
      log_level: info
  template:
    spec:
      initcontainers:
      - name: init
        image: gcr.io/kuar-demo/kuard-amd64:1
      containers:
      - name: init
        image: gcr.io/kuar-demo/kuard-amd64:1
```

Đây là phần mở rộng của mô hình tạo khuôn mẫu mà chúng ta đã thấy trong phần trước, trong đó chỉ một số đầu vào nhất định được hiển thị cho người dùng cuối.  Tuy nhiên, trong trường hợp này, chúng ta có thể xây dựng một đối tượng đầu vào có ý nghĩa trong ngữ cảnh của ứng dụng (chứ không phải là tệp  *Values.yaml* tương đối không có cấu trúc) và được các nhà phát triển hiểu một cách trực quan hơn. Mặc dù vẫn có khả năng xảy ra hiện tượng rò rỉ trừu tượng với cách tiếp cận này, nhưng ít có khả năng là nhóm nền tảng (tạo CRD/toán tử) có toàn quyền kiểm soát cách tạo và sửa đổi các tài nguyên cơ bản thay vì phải làm việc trong các ràng buộc của các đối tượng hiện có như với phương pháp Helm. Họ cũng có khả năng (với bộ điều khiển) tạo ra logic phức tạp hơn nhiều thông qua ngôn ngữ lập trình có mục đích chung thay vì bị giới hạn bởi các chức năng tích hợp của Helm.

Tuy nhiên, như chúng ta đã thảo luận trước đó, điều này đi kèm với sự đánh đổi là các nhóm nền tảng giờ đây phải có chuyên môn về lập trình. Để biết thêm chi tiết về cách tạo các dịch vụ và nhà khai thác nền tảng, hãy xem Chương 11.

Bằng cách sử dụng toán tử, chúng ta cũng có thể gọi các API bên ngoài để tích hợp chức năng phong phú hơn vào các loại đối tượng trừu tượng của mình.  Ví dụ: một máy khách có hệ thống DNS nội bộ mà tất cả các ứng dụng cần được đăng ký để hoạt động chính xác và có thể tiếp xúc với các máy khách bên ngoài. Luồng hiện tại sẽ yêu cầu các nhà phát triển truy cập một cổng web và thêm thủ công vị trí dịch vụ của họ cũng như các cổng họ cần chuyển tiếp từ tên DNS được chỉ định của họ. Chúng tôi có một số tùy chọn để nâng cao trải nghiệm của nhà phát triển.

Nếu chúng ta đang sử dụng các đối tượng Kubernetes gốc (như Ingress trong trường hợp này), chúng ta có thể tạo một toán tử sẽ đọc chú thích đặc biệt trên Ingress được áp dụng và tự động đăng ký ứng dụng với dịch vụ DNS. Điều này có thể trông giống như sau:

```
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: my-app
  annotations:
    company.ingress.required: true
spec:
  rules:
  - host: "my-app"
    http:
      paths:
      - path: /
        backend:
          service:
            name: my-app
            port:
              number: 8000
```

Bộ điều khiển của chúng tôi sẽ đọc chú thích `company.ingress.required: true` và tùy thuộc vào tên của ứng dụng, Không gian tên hoặc một số siêu dữ liệu khác có thể đăng ký các bản ghi DNS thích hợp, cũng như có khả năng sửa đổi trường máy chủ tùy thuộc vào các quy tắc nhất định. Mặc dù nó giúp giảm rất nhiều công việc thủ công (tạo bản ghi) mà nhà phát triển yêu cầu, nhưng nó vẫn yêu cầu một số kiến thức/tạo đối tượng Kubernetes (trong trường hợp này là Ingress). Theo cách đó, nó phù hợp hơn với mức độ trừu tượng được mô tả trong phần trước.

Một tùy chọn khác là sử dụng tài nguyên tùy chỉnh như `PinterestService`. Chúng tôi có tất cả thông tin chúng tôi cần được gói gọn ở đó và chúng tôi có thể tạo Ingress thông qua nhà điều hành của mình, cũng như định cấu hình các dịch vụ bên ngoài như hệ thống DNS.  Chúng tôi chưa tiết lộ bất kỳ thông tin trừu tượng cơ bản nào cho nhà phát triển và hoàn toàn linh hoạt trong việc triển khai.

### Hỗ trợ các mức độ trừu tượng khác nhau

Khi quyết định mức độ trừu tượng phù hợp để cung cấp cho tổ chức của bạn, điều quan trọng là phải suy nghĩ về cách bạn sẽ ghi lại và hỗ trợ chúng. Ví dụ: khi sử dụng thứ gì đó như Helm (hoặc các công cụ tạo khuôn mẫu khác) hoặc một phương pháp tiếp cận để chắt lọc các đối tượng Kubernetes thô (Pod, PVC, ConfigMaps, v.v.), bạn có thể tận dụng một lượng lớn tài nguyên cộng đồng khi khắc phục sự cố.

Một ví dụ về điều này có thể là tình trạng trạng thái trên PVC mô tả lý do tại sao bộ nhớ không thể bị ràng buộc hoặc có thể là thông báo lỗi đến từ Helm khi cố gắng cài đặt Biểu đồ có mẫu bị định cấu hình sai. Cả hai trường hợp này đều có thể dễ dàng được tìm kiếm trực tuyến nhờ vào tài liệu đầy đủ và phong phú cũng như trải nghiệm cộng đồng được chia sẻ với các công cụ và đối tượng thường được sử dụng đó.

Khi trừu tượng hóa hoàn toàn các đối tượng đó (phía sau các quy trình nơi nhà phát triển không có quyền truy cập gỡ lỗi thô hoặc phía sau các loại tài nguyên tùy chỉnh như `PinterestSer` `vice`), các nhóm phát triển có thể gặp khó khăn hơn rất nhiều khi khai thác các nguồn cộng đồng được chia sẻ đó nếu phạm vi sử dụng rất hẹp (có thể chỉ trong nội bộ tổ chức của bạn). Trong những trường hợp này, tài liệu tốt là cần thiết nhưng việc cung cấp *cửa sổ* cho những phần bên trong cơ bản đó có thể hữu ích trong các tình huống kính vỡ. Cách tiếp cận kính vỡ đặc biệt mạnh mẽ vì nó cho phép người dùng cuối trải nghiệm mức độ trừu tượng cao mặc định, giảm thiểu xung đột hàng ngày nhưng có thể đi sâu vào và chọn sử dụng mức độ trừu tượng khác nếu được yêu cầu hoặc mong muốn (dựa trên bộ kỹ năng hoặc kiến thức cá nhân).  Theo kinh nghiệm của chúng tôi, mô hình này phải là mô hình lý tưởng khi thiết kế các nền tảng trừu tượng.

Một khía cạnh liên quan khác ở đây là  *khả năng chuyển giao* của các kỹ năng.  Khi các kỹ năng Kubernetes ngược dòng trở nên phổ biến hơn, những người đó sẽ tương tác và khắc phục sự cố nền tảng dễ dàng hơn nếu các nội dung cơ bản có thể truy cập được hoặc bị lộ. Cũng có thể thuận lợi hơn nếu có một nền tảng thuần túy hơn (hoặc ít nhất là một nền tảng có thể truy cập được các lớp) để thu hút nhân tài, những người có thể không muốn thâm nhập sâu vào bất kỳ nền tảng/phân phối hạ nguồn cụ thể nào vì sợ thu hẹp bộ kỹ năng của họ.

Ngay cả với cách tiếp cận nhà điều hành và tài nguyên tùy chỉnh mà chúng tôi đã thảo luận trong phần này, chúng tôi vẫn tiết lộ một số cơ chế cốt lõi của nền tảng cho các nhóm phát triển.  Chúng ta cần chỉ định siêu dữ liệu, phiên bản API và loại tài nguyên Kubernetes hợp lệ. Chúng tôi cũng tiết lộ YAML (trừ khi chúng tôi cũng cung cấp quy trình, trình bao bọc hoặc giao diện người dùng để xây dựng nó) và các điểm kỳ quặc liên quan đến nó. Trong phần tiếp theo (và cuối cùng), chúng ta sẽ chuyển hoàn toàn sang bên phải trên phổ trừu tượng của mình và nói về một số tùy chọn cho phép các nhà phát triển chuyển trực tiếp từ mã ứng dụng của họ sang nền tảng và thậm chí không nhất thiết phải biết về Kubernetes.

### Làm cho Kubernetes trở nên vô hình

Trong các phần trước, chúng ta đã di chuyển từ trái sang phải trên phạm vi trừu tượng, bắt đầu với quyền truy cập ít trừu tượng nhất (quyền truy cập `kubectl` thô) và bây giờ kết thúc bằng một nền tảng được trừu tượng hóa hoàn toàn.  Trong phần này, chúng ta sẽ nói về các trường hợp và công cụ trong đó các nhà phát triển thậm chí không biết họ đang sử dụng Kubernetes và giao diện duy nhất của họ với nền tảng (ít nhiều) là cam kết/đẩy mã, cho phép họ giữ được trọng tâm khá hẹp (và sâu) mà không tiếp xúc với các sắc thái nền tảng. Các nhà cung cấp SaaS như Heroku và các công cụ như Cloud Foundry đã phổ biến trải nghiệm *push* tập trung vào nhà phát triển hơn 10 năm trước. Ý tưởng là công cụ này (một khi đã được cấu hình) sẽ cung cấp một nền tảng như một dịch vụ (PaaS, hiện là một thuật ngữ mơ hồ) chứa tất cả các thành phần bổ sung cần thiết để ứng dụng hoạt động (ngăn xếp khả năng quan sát, một số dạng quản lý định tuyến/lưu lượng, danh mục phần mềm, v.v.) và sẽ cho phép các nhà phát triển  *chỉ cần* đẩy mã vào kho lưu trữ nguồn. Các thành phần chuyên dụng trong nền tảng sẽ đặt ra các giới hạn tài nguyên thích hợp, cung cấp môi trường (nếu cần) để mã chạy và kết hợp các thành phần PaaS tiêu chuẩn để mang lại trải nghiệm người dùng cuối hợp lý.

Bạn có thể nghĩ rằng có một số điểm giao thoa với Kubernetes ở đây, điều này cũng cung cấp cho chúng ta một số nguyên tắc cơ bản để kích hoạt một số chức năng tương tự. Khi nền tảng PaaS ban đầu được xây dựng, Docker và Kubernetes chưa tồn tại và mức độ phổ biến của khối lượng công việc trong container thô sơ hơn là rất hạn chế. Do đó, những công cụ này được xây dựng từ đầu cho môi trường dựa trên máy ảo.  Chúng tôi hiện ngày càng thấy những công cụ này (và những công cụ mới khác) được chuyển sang hoặc viết lại cho Kubernetes vì lý do chính xác mà chúng tôi đã xác định trước đó.  Kubernetes cung cấp nền tảng cơ học rất mạnh mẽ, các quy ước API và các nguyên mẫu thô để  *xây dựng* các nền tảng cấp cao hơn này trên nền tảng đó. Một trong những lời chỉ trích thường được đưa ra ở Kubernetes là nó tạo ra một mức độ phức tạp bổ sung không hề nhỏ vào môi trường, cho cả nhóm vận hành và nhóm phát triển (ngoài việc chuyển đổi mô hình sang các thùng chứa cũng phải được thương lượng). Tuy nhiên, quan điểm này bỏ lỡ một trong những mục tiêu chính của Kubernetes (như người đồng sáng lập Joe Beda đã trình bày nhiều lần) là trở thành một nền tảng  *để xây dựng nền tảng*. Sự phức tạp sẽ luôn tồn tại ở đâu đó, nhưng thông qua các quyết định kiến trúc và nguyên thủy, Kubernetes cho phép chúng ta trừu tượng hóa sự phức tạp đối với các nhà phát triển nền tảng, nhà cung cấp và cộng đồng nguồn mở để họ xây dựng trải nghiệm triển khai và phát triển liền mạch *trên* Kubernetes.

Chúng tôi đã đề cập đến Cloud Foundry, có lẽ là PaaS nguồn mở phổ biến và thành công nhất (hiện đã được chuyển sang Kubernetes) và có các tùy chọn khá hoàn thiện khác như Google App Engine (và một số công nghệ không có máy chủ khác) và các bộ phận của RedHat OpenShift. Ngoài những nền tảng này, chúng tôi còn thấy nhiều nền tảng xuất hiện hơn khi không gian trưởng thành. Một nền tảng phổ biến như vậy là Backstage, ban đầu được tạo bởi Spotify.  Hiện là dự án CNCF Sandbox, nó là một nền tảng để xây dựng các cổng cung cấp sự trừu tượng hóa phù hợp cho các nhà phát triển để triển khai và quản lý ứng dụng. Ngay cả khi chúng tôi viết chương này, HashiCorp (nhà phát triển nhiều công cụ OSS gốc trên nền tảng đám mây như Vault và Consul) vừa công bố Project Waypoint, một công cụ mới giúp tách người dùng cuối khỏi các nền tảng triển khai cơ bản và cung cấp khả năng trừu tượng hóa cấp cao cho các nhóm phát triển. Trong bài đăng trên blog thông báo của họ, họ đã viết:

Chúng tôi xây dựng Waypoint vì một lý do đơn giản: các nhà phát triển chỉ muốn triển khai. —Mitchell Hashimoto, “Công bố điểm tham chiếu HashiCorp” Waypoint nhằm mục đích gói gọn các giai đoạn xây dựng, triển khai và phát hành của quá trình phát triển phần mềm. Với Waypoint, các nhà phát triển vẫn phải tạo (hoặc nhờ trợ giúp tạo) tệp cấu hình mô tả quy trình của họ, tương tự như Dockerfile ngoại trừ việc nó mô tả toàn bộ các giai đoạn theo cách tối thiểu, chỉ yêu cầu các đầu vào thiết yếu. Một ví dụ về cấu hình này như sau:

```
project = "example-nodejs"
```

```
app "example-nodejs" {
  labels = {
      "service" = "example-nodejs",
      "env" = "dev"
  }
```

```
  build {
    use "pack" {}
    registry {
        use "docker" {
          image = "example-nodejs"
          tag = "1"
          local = true
        }
    }
 }
```

```
  deploy {
    use "kubernetes" {
    probe_path = "/"
    }
  }
```

```
  release {
    use "kubernetes" {
    }
  }
}
```

Lưu ý rằng cách tiếp cận của Waypoint vẫn là đẩy  *một số* độ phức tạp lên nhà phát triển (viết tệp này);  tuy nhiên, họ đã loại bỏ một số lượng lớn các quyết định. Việc trừu tượng hóa nền tảng không phải lúc nào cũng có nghĩa là loại bỏ tất cả sự phức tạp khỏi quy trình hoặc không ai phải học bất cứ điều gì mới.  Thay vào đó, như trong trường hợp này, chúng ta có thể giới thiệu một giao diện mới, đơn giản hóa *ở mức độ trừu tượng phù hợp* đạt được điểm cao về tốc độ và tính linh hoạt. Trong trường hợp của Waypoint, ngay cả nền tảng cơ bản cũng có thể được tắt trong giai đoạn triển khai và phát hành để sử dụng thứ gì đó như Nomad của Hashicorp hoặc một số công cụ điều phối khác.  Tất cả các chi tiết và logic cơ bản đều được nền tảng trừu tượng hóa. Khi Kubernetes và các nền tảng khác này phát triển và trở nên ổn định hơn cũng như *nhàm chán* (một số người cho rằng chúng tôi đã gần đạt được điều đó), thì sự đổi mới thực sự sẽ tiếp tục trong việc phát triển các nền tảng cấp cao hơn để hỗ trợ tốt hơn các nhóm phát triển mang lại giá trị kinh doanh nhanh hơn. **Tóm tắt** Trong chương này, chúng ta đã thảo luận về các lớp trừu tượng khác nhau mà nhóm nền tảng có thể cung cấp cho người dùng của họ (thường là nhóm phát triển) cũng như các công cụ và mẫu phổ biến mà chúng ta đã thấy được sử dụng để triển khai chúng. Có lẽ hơn bất kỳ lĩnh vực nào khác, đây là nơi văn hóa, lịch sử, công cụ, bộ kỹ năng, v.v. của tổ chức, v.v., tất cả sẽ cung cấp thông tin cho mọi quyết định và sự đánh đổi mà bạn chọn và hầu hết mọi khách hàng mà chúng tôi từng làm việc cùng đã chọn giải quyết các vấn đề được mô tả trong chương này theo những cách hơi khác nhau.

Cũng cần lưu ý rằng mặc dù chúng tôi thường tán thành giá trị của việc để các nhóm phát triển không phải quan tâm quá nhiều đến nền tảng triển khai cơ bản, nhưng điều đó  *không* có nghĩa là đây luôn là lựa chọn đúng đắn hoặc các nhà phát triển không bao giờ nên hiểu ứng dụng của họ đang chạy ở đâu và như thế nào. Ví dụ: thông tin này là chìa khóa để có thể tận dụng các tính năng cụ thể của nền tảng hoặc có thể khắc phục sự cố với phần mềm của họ. Như mọi khi, duy trì sự cân bằng mạnh mẽ thường là cách thành công nhất để tiến về phía trước.

